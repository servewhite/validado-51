import { useState, useEffect, useRef, useMemo } from "react";
import { ArrowLeft, Copy, CheckCircle, Loader2, Truck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/contexts/CartContext";
import StoreHeader from "@/components/StoreHeader";
import { toast } from "sonner";

type Step = "form" | "payment-method" | "pix";

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPrice } = useCart();
  const [step, setStep] = useState<Step>("form");
  const [selectedPayment, setSelectedPayment] = useState("pix");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [form, setForm] = useState({
    nome: "",
    email: "",
    telefone: "",
    cpf: "",
    cep: "",
    endereco: "",
    estado: "",
    cidade: "",
  });

  const [loading, setLoading] = useState(false);
  const [pixData, setPixData] = useState<{
    id: string;
    qr_code_image: string;
    pix_copy_paste: string;
    expires_at: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const allFilled = Object.values(form).every((v) => v.trim() !== "");

  const getUtmParams = () => {
    const params = new URLSearchParams(window.location.search);
    const utmParams: Record<string, string> = {};
    ["utm_source", "utm_campaign", "utm_medium", "utm_content", "utm_term", "src", "sck"].forEach((key) => {
      const val = params.get(key) || localStorage.getItem(key);
      if (val) utmParams[key] = val;
    });
    return utmParams;
  };

  const getXcod = (): string | null => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("xcod");
    if (fromUrl) return fromUrl;
    const cookies = document.cookie.split(";");
    for (const cookie of cookies) {
      const [key, val] = cookie.trim().split("=");
      if (key === "xcod") return decodeURIComponent(val);
    }
    return localStorage.getItem("xcod");
  };

  const sendUtmifyConversion = async (
    orderId: string,
    status: "waiting_payment" | "paid",
    amountInCents: number,
    approvedDate?: string
  ) => {
    try {
      const utmParams = getUtmParams();
      const xcod = getXcod();

      await fetch("/.netlify/functions/utmify-conversion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          status,
          amount: amountInCents,
          xcod: xcod || undefined,
          approvedDate: approvedDate || null,
          customer: {
            name: form.nome,
            email: form.email,
            phone: form.telefone.replace(/\D/g, ""),
            document: form.cpf.replace(/\D/g, ""),
          },
          products: items.map((item) => ({
            id: String(item.id),
            name: item.title,
            planId: null,
            planName: null,
            quantity: item.quantity,
            priceInCents: Math.round(item.price * 100),
          })),
          trackingParameters: {
            src: utmParams.src || null,
            sck: utmParams.sck || null,
            utm_source: utmParams.utm_source || null,
            utm_campaign: utmParams.utm_campaign || null,
            utm_medium: utmParams.utm_medium || null,
            utm_content: utmParams.utm_content || null,
            utm_term: utmParams.utm_term || null,
          },
          commission: {
            totalPriceInCents: amountInCents,
            gatewayFeeInCents: 0,
            userCommissionInCents: amountInCents,
          },
        }),
      });
    } catch (err) {
      console.error("Utmify conversion error:", err);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allFilled) return;
    setStep("payment-method");
  };

  const handleGeneratePix = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const amountInCents = Math.round(totalPrice * 100);
      const amountInReais = Number((amountInCents / 100).toFixed(2));
      const utmParams = getUtmParams();
      const xcod = getXcod();
      const externalId = `pedido-${Date.now()}`;

      const payload = {
        amount: amountInReais,
        external_id: externalId,
        client: {
          name: form.nome,
          email: form.email,
          cpf: form.cpf.replace(/\D/g, ""),
          phone: form.telefone.replace(/\D/g, ""),
        },
        orderItems: items.map((item) => ({
          id: String(item.id),
          name: item.title,
          quantity: item.quantity,
          price: Number(item.price.toFixed(2)),
        })),
        ...utmParams,
        ...(xcod ? { xcod } : {}),
      };

      const res = await fetch("/.netlify/functions/create-pix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Erro ao gerar Pix");
      }

      const transactionId =
        data.id || data.transactionId || data.transaction?.id || data.transaction?.transactionId;
      const pixQrCode =
        data.pixQrCode || data.pix?.pixQrCode || data.transaction?.pixQrCode || "";
      const pixCopyPaste =
        data.pixCopyPaste || data.pix?.pixCopyPaste || data.transaction?.pixCopyPaste || "";

      setPixData({
        id: transactionId,
        qr_code_image: pixQrCode,
        pix_copy_paste: pixCopyPaste,
        expires_at: data.expiresAt || data.expires_at || "",
      });
      setStep("pix");

      // Send "waiting_payment" to Utmify
      sendUtmifyConversion(externalId, "waiting_payment", amountInCents);

      startPolling(transactionId, externalId, amountInCents);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao gerar Pix";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const startPolling = (pixId: string, externalId: string, amountInCents: number) => {
    pollingRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/.netlify/functions/pix-status?id=${pixId}`);
        const data = await res.json();

        if (data.status === "paid") {
          if (pollingRef.current) clearInterval(pollingRef.current);
          toast.success("Pagamento confirmado!");

          // Send "paid" status to Utmify
          const approvedDate = new Date().toISOString().replace("T", " ").substring(0, 19);
          sendUtmifyConversion(externalId, "paid", amountInCents, approvedDate);

          navigate("/obrigado");
        } else if (data.status === "expired" || data.status === "cancelled") {
          if (pollingRef.current) clearInterval(pollingRef.current);
          toast.error("Pix expirado. Tente novamente.");
          setPixData(null);
        }
      } catch {
      }
    }, 10000);
  };

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!pixData) return;
    try {
      await navigator.clipboard.writeText(pixData.pix_copy_paste);
      setCopied(true);
      toast.success("Código Pix copiado!");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast.error("Erro ao copiar");
    }
  };

  if (step === "pix" && pixData) {
    const rawQrCodeImage = pixData.qr_code_image.trim();
    const looksLikeBase64Image =
      /^[A-Za-z0-9+/=]+$/.test(rawQrCodeImage) &&
      (rawQrCodeImage.startsWith("iVBOR") ||
        rawQrCodeImage.startsWith("/9j/") ||
        rawQrCodeImage.startsWith("R0lGOD"));

    const qrCodeImageSrc = rawQrCodeImage
      ? rawQrCodeImage.startsWith("data:")
        ? rawQrCodeImage
        : rawQrCodeImage.startsWith("http")
          ? rawQrCodeImage
          : looksLikeBase64Image
            ? `data:image/png;base64,${rawQrCodeImage}`
            : null
      : null;

    const qrCodeValue = (pixData.pix_copy_paste || (!qrCodeImageSrc ? rawQrCodeImage : "")).trim();

    return (
      <div className="min-h-screen bg-background">
        <StoreHeader />
        <div className="max-w-xl mx-auto pb-8">
          <div className="px-4 py-4 flex items-center gap-3 border-b border-border">
            <h1 className="text-xl font-bold text-foreground">Pagamento via Pix</h1>
          </div>

          <div className="px-4 py-8 flex flex-col items-center gap-6">
            <div className="bg-muted rounded-xl p-6 flex flex-col items-center gap-4 w-full">
              <p className="text-sm text-muted-foreground">Escaneie o QR Code para pagar</p>
              {qrCodeImageSrc ? (
                <img
                  src={qrCodeImageSrc}
                  alt="QR Code Pix"
                  className="w-56 h-56 rounded-lg border border-border bg-background"
                />
              ) : qrCodeValue ? (
                <div className="rounded-lg border border-border bg-background p-3">
                  <QRCodeSVG
                    value={qrCodeValue}
                    size={200}
                    level="M"
                    includeMargin
                    className="w-56 h-56"
                  />
                </div>
              ) : (
                <div className="w-56 h-56 rounded-lg border border-border bg-background flex items-center justify-center px-4 text-center text-sm text-muted-foreground">
                  QR Code indisponível no momento.
                </div>
              )}
              <p className="text-xs text-muted-foreground text-center">
                ou copie o código abaixo
              </p>
              <div className="w-full bg-background border border-border rounded-lg p-3 text-xs text-foreground break-all font-mono">
                {pixData.pix_copy_paste}
              </div>
              <Button onClick={handleCopy} variant="outline" className="w-full gap-2">
                {copied ? (
                  <>
                    <CheckCircle className="w-4 h-4" /> Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copiar Código Pix
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Aguardando confirmação do pagamento...
            </div>

            <p className="text-xs text-destructive text-center">
              ⚠️ Nosso Pix está passando por uma instabilidade. Caso tenha algum alerta de golpe, pode ficar despreocupado: todas as nossas transferências são monitoradas pelo Banco Central.
            </p>

            <div className="border border-border rounded-lg p-4 w-full space-y-2">
              <h3 className="font-bold text-foreground text-sm">Resumo</h3>
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm text-muted-foreground">
                  <span>{item.quantity}x {item.title}</span>
                  <span>R$ {(item.price * item.quantity).toFixed(2).replace(".", ",")}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-foreground pt-2 border-t border-border">
                <span>Total</span>
                <span>R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "payment-method") {
    return (
      <div className="min-h-screen bg-background">
        <StoreHeader />
        <div className="max-w-xl mx-auto pb-8">
          <div className="px-4 py-4 flex items-center gap-3 border-b border-border">
            <button onClick={() => setStep("form")} className="p-2 hover:bg-muted rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <h1 className="text-xl font-bold text-foreground">Forma de Pagamento</h1>
          </div>

          <div className="px-4 py-6 space-y-6">
            <div
              onClick={() => setSelectedPayment("pix")}
              className={`border-2 rounded-lg p-4 flex items-center gap-4 cursor-pointer transition-colors ${
                selectedPayment === "pix"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground"
              }`}
            >
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                selectedPayment === "pix" ? "border-primary" : "border-muted-foreground"
              }`}>
                {selectedPayment === "pix" && (
                  <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground">Pix</p>
                <p className="text-sm text-muted-foreground">Pagamento instantâneo via QR Code</p>
              </div>
              <img src="https://i.postimg.cc/zXRV1JXs/2889edc1-1a70-456a-a32c-e3f050102347.png" alt="Pix" className="w-8 h-8 object-contain" />
            </div>

            <div className="border border-border rounded-lg p-4 space-y-2">
              <h3 className="font-bold text-foreground text-sm">Resumo do Pedido</h3>
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm text-muted-foreground">
                  <span>{item.quantity}x {item.title}</span>
                  <span>R$ {(item.price * item.quantity).toFixed(2).replace(".", ",")}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-foreground pt-2 border-t border-border">
                <span>Total</span>
                <span>R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
              </div>
            </div>

            <Button
              onClick={handleGeneratePix}
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base py-5 rounded-lg"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Gerando Pix...
                </span>
              ) : (
                "Pagar com Pix"
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <StoreHeader />
      <div className="max-w-xl mx-auto pb-8">
        <div className="px-4 py-4 flex items-center gap-3 border-b border-border">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-xl font-bold text-foreground">Dados de Entrega</h1>
        </div>

        <form onSubmit={handleSubmit} className="px-4 py-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome Completo</Label>
            <Input id="nome" placeholder="Seu nome completo" value={form.nome} onChange={(e) => handleChange("nome", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" placeholder="seu@email.com" value={form.email} onChange={(e) => handleChange("email", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="telefone">Telefone</Label>
            <Input id="telefone" placeholder="(00) 00000-0000" value={form.telefone} onChange={(e) => handleChange("telefone", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cpf">CPF</Label>
            <Input id="cpf" placeholder="000.000.000-00" value={form.cpf} onChange={(e) => handleChange("cpf", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cep">CEP</Label>
            <Input id="cep" placeholder="00000-000" value={form.cep} onChange={(e) => handleChange("cep", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="endereco">Endereço</Label>
            <Input id="endereco" placeholder="Rua, número, complemento" value={form.endereco} onChange={(e) => handleChange("endereco", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="estado">Estado</Label>
              <Input id="estado" placeholder="SP" value={form.estado} onChange={(e) => handleChange("estado", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cidade">Cidade</Label>
              <Input id="cidade" placeholder="São Paulo" value={form.cidade} onChange={(e) => handleChange("cidade", e.target.value)} />
            </div>
          </div>

          {form.endereco.trim() && form.cidade.trim() && form.estado.trim() && form.cep.trim() && (() => {
            const today = new Date();
            const minDate = new Date(today);
            minDate.setDate(today.getDate() + 2);
            const maxDate = new Date(today);
            maxDate.setDate(today.getDate() + 3);
            const fmt = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
            return (
              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 flex items-start gap-3 mt-4">
                <img src="https://i.postimg.cc/bJcjkhjr/239-2398980-correios-logo-correios-logo-png-transparent-png.jpg" alt="Correios" className="w-8 h-8 object-contain mt-0.5 shrink-0 rounded" />
                <div>
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Frete Grátis pelos Correios</p>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400">
                    Previsão de entrega: <span className="font-semibold">{fmt(minDate)} - {fmt(maxDate)}</span>
                  </p>
                </div>
              </div>
            );
          })()}

          <div className="border border-border rounded-lg p-4 mt-6 space-y-2">
            <h3 className="font-bold text-foreground text-sm">Resumo do Pedido</h3>
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm text-muted-foreground">
                <span>{item.quantity}x {item.title}</span>
                <span>R$ {(item.price * item.quantity).toFixed(2).replace(".", ",")}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-foreground pt-2 border-t border-border">
              <span>Total</span>
              <span>R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
            </div>
          </div>

          <Button
            type="submit"
            disabled={!allFilled}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base py-5 rounded-lg mt-4"
          >
            Continuar para Pagamento
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
