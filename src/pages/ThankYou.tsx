import { CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import StoreHeader from "@/components/StoreHeader";
import { useCart } from "@/contexts/CartContext";
import { useEffect } from "react";

const ThankYou = () => {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <StoreHeader />
      <div className="max-w-xl mx-auto px-4 py-16 flex flex-col items-center text-center gap-6">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Pagamento Confirmado!</h1>
        <p className="text-muted-foreground">
          Obrigado pela sua compra! Seu pedido foi recebido e está sendo processado.
        </p>
        <Button onClick={() => navigate("/")} className="mt-4">
          Voltar para a Loja
        </Button>
      </div>
    </div>
  );
};

export default ThankYou;
