import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Truck, Shield, RotateCcw, Star, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import albumCover from "@/assets/album-cover.png";
import envelopesPack from "@/assets/envelopes-pack.png";


const combos = [
  {
    id: 5,
    title: "Álbum Capa Dura + 20 Envelopes",
    originalPrice: 249.90,
    price: 150.00,
    discount: 40,
    image: "https://i.postimg.cc/MGPMgZz1/Design-sem-nome.png",
  },
  {
    id: 1,
    title: "Combo 20 Envelopes",
    originalPrice: 29.90,
    price: 19.90,
    discount: 33,
    image: "https://i.postimg.cc/3R17VXQ9/20-ENVELOPES.png",
  },
  {
    id: 2,
    title: "Combo 50 Envelopes + 1 Carta Rara",
    originalPrice: 49.90,
    price: 29.90,
    discount: 40,
    image: "https://i.postimg.cc/qBcCBS46/20-ENVELOPES-(1).png",
  },
  {
    id: 3,
    title: "Combo 100 Envelopes + 2 Cartas Raras",
    originalPrice: 69.90,
    price: 39.90,
    discount: 43,
    image: "https://i.postimg.cc/tCTC0MTR/20-ENVELOPES-(2).png",
  },
  {
    id: 4,
    title: "Combo 10 Cartas Ouro Raras",
    originalPrice: 99.90,
    price: 59.90,
    discount: 40,
    image: "https://i.postimg.cc/D0DV35jW/20-ENVELOPES-(3).png",
  },
];

const ProductPage = () => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const navigate = useNavigate();
  const { addItem } = useCart();

  const images = [albumCover, envelopesPack];
  const price = 69.90;


  return (
    <div className="max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <div className="px-4 py-3">
        <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Home</a>
      </div>

      {/* Product Title */}
      <div className="px-4 pb-4">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
          Álbum Brochura da Copa do Mundo 2026 mais 20 Envelopes
        </h1>
        <Badge className="mt-3 bg-badge-green text-badge-green-foreground hover:bg-badge-green border-0 rounded-full px-4 py-1 text-sm font-semibold">
          Pré-venda
        </Badge>
      </div>

      {/* Product Images */}
      <div className="px-4 pb-6">
        <div className="bg-muted rounded-xl p-6 flex items-center justify-center min-h-[300px] md:min-h-[400px]">
          <img
            src={images[selectedImage]}
            alt="Produto"
            className="max-h-[350px] object-contain transition-all duration-300"
          />
        </div>
        <div className="flex gap-3 mt-4">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelectedImage(i)}
              className={`w-20 h-20 rounded-lg border-2 overflow-hidden transition-all ${
                selectedImage === i ? "border-brand-red shadow-md" : "border-border"
              }`}
            >
              <img src={img} alt={`Imagem ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Price & Add to Cart */}
      <div className="px-4 py-6 border-t border-border">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-sm text-muted-foreground line-through">R$ 119,90</span>
          <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-semibold">-41%</span>
        </div>
        <p className="text-3xl font-extrabold text-foreground mb-1">
          R$ {price.toFixed(2).replace(".", ",")}
        </p>
        <p className="text-sm text-muted-foreground mb-4">
          ou 3x de R$ {(price / 3).toFixed(2).replace(".", ",")} sem juros
        </p>

        <Button
          onClick={() => {
            addItem({ id: 0, title: "Álbum Capa dura da Copa do Mundo 2026 mais 20 Envelopes", price, image: albumCover });
            navigate("/checkout");
          }}
          className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
        >
          Comprar Agora
        </Button>

        {/* Features */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <Truck className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Frete Grátis</span>
          </div>
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Compra Segura</span>
          </div>
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <RotateCcw className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Troca Fácil</span>
          </div>
        </div>

        {/* Combos / Produtos relacionados */}
        <div className="mt-8">
          <h2 className="text-lg font-bold text-foreground mb-4">Combos para você</h2>
          <div className="flex gap-3 overflow-x-auto pb-3 -mx-4 px-4 snap-x snap-mandatory scrollbar-hide">
            {combos.map((combo) => (
              <div
                key={combo.id}
                className="border border-border rounded-xl overflow-hidden bg-background flex flex-col flex-shrink-0 w-[160px] snap-start"
              >
                <div className="bg-muted flex items-center justify-center p-3 aspect-square">
                  <img src={combo.image} alt={combo.title} className="max-h-full max-w-full object-contain" />
                </div>
                <div className="p-3 flex-1 flex flex-col">
                  <p className="text-xs text-foreground leading-snug mb-2 line-clamp-2 min-h-[32px]">
                    {combo.title}
                  </p>
                  <div className="mt-auto">
                    <p className="text-[11px] text-muted-foreground line-through leading-tight">
                      R$ {combo.originalPrice.toFixed(2).replace(".", ",")}
                    </p>
                    <div className="flex items-baseline gap-1 flex-wrap">
                      <span className="text-base font-extrabold text-foreground">
                        R$ {combo.price.toFixed(2).replace(".", ",")}
                      </span>
                      <span className="text-[11px] font-semibold text-primary">
                        {combo.discount}% OFF
                      </span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() =>
                        addItem({ id: combo.id, title: combo.title, price: combo.price, image: combo.image })
                      }
                      className="w-full mt-2 h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg gap-1"
                    >
                      <ShoppingCart className="w-3 h-3" />
                      Adicionar
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="px-4 py-6 border-t border-border">
        <h2 className="text-lg font-bold text-foreground mb-3">Descrição do Produto</h2>
        <div className="text-sm text-muted-foreground leading-relaxed space-y-4">
          <p>
            As emoções do maior espetáculo esportivo do mundo eternizadas no maior álbum de figurinhas de todos os tempos! Uma coleção completa, com todas as seleções classificadas, cromos especiais e todos os detalhes para você acompanhar de pertinho a disputa pela taça da Copa do Mundo da FIFA 2026™!
          </p>
          <p>
            O álbum tem 980 cromos, sendo 68 deles especiais, e contempla as 48 seleções que participam do Mundial de 2026, que acontece entre junho e julho no México, nos Estados Unidos e no Canadá.
          </p>
          <p className="font-bold text-foreground">FICHA TÉCNICA</p>
          <p>
            Álbum brochura formato fechado: 232 x 270 mm, 112 páginas + capa / Miolo e capa: 4 cores / Álbum capa dura formato fechado: 232 x 27 mm, 112 páginas + capa / Miolo e capa: 4 cores ou versão com acabamento metalizado / 980 cromos formato 49 x 65 mm (912 em couché, 68 especiais em papel metalizado). Envelopes no formato 80 x 100 mm com 7 cromos.
          </p>
        </div>
      </div>

      {/* Avaliações */}
      <section className="px-4 py-6 border-t border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Avaliações de Clientes</h2>
          <div className="flex items-center gap-1">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4" fill="#facc15" color="#facc15" />
              ))}
            </div>
            <span className="text-sm font-semibold text-foreground ml-1">5.0</span>
          </div>
        </div>
        <div className="space-y-4">
          {[
            { name: "Ricardo Oliveira", city: "São Paulo/SP", text: "Comprei na pré-venda e chegou super rápido! O álbum de capa dura é sensacional, muito mais resistente que o comum. Já comecei a colar as primeiras figurinhas com meu filho, ele adorou!" },
            { name: "Juliana Mendes", city: "Belo Horizonte/MG", text: "Estava com receio de comprar por ser um site novo, mas o atendimento foi excelente e o rastreio funcionou direitinho. O combo com 20 envelopes vale muito a pena pelo preço!", image: "https://i.postimg.cc/jd52NYKV/D-NQ-NP-2X-716563-MLA110197825916-052026-F.webp" },
            { name: "Marcos Silva", city: "Curitiba/PR", text: "Melhor preço que encontrei para o álbum de capa dura. A qualidade da Panini é indiscutível e o site entregou tudo lacrado e muito bem embalado. Recomendo!", image: "https://i.postimg.cc/d1j3RqD4/D-NQ-NP-2X-924453-MLA110220196762-052026-F.webp" },
            { name: "Ana Paula Souza", city: "Rio de Janeiro/RJ", text: "O frete grátis foi o diferencial para mim. O álbum é lindo e os envelopes vieram com várias figurinhas brilhantes. Já estou ansiosa para a Copa!", image: "https://i.postimg.cc/wMBqhLCq/D-NQ-NP-2X-870983-MLA111006043577-042026-F.webp" },
            { name: "Felipe Santos", city: "Porto Alegre/RS", text: "Excelente oportunidade de garantir o álbum antes de todo mundo. O processo de compra via Pix foi instantâneo e seguro. Já indiquei para o pessoal do trabalho!", image: "https://i.postimg.cc/Kj4bKFTP/D-NQ-NP-2X-960349-MLA111141803809-052026-F.webp" },
          ].map((review: any, i) => (
            <div key={i} className="bg-muted/40 border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">{review.name}</p>
                  <p className="text-xs text-muted-foreground">{review.city}</p>
                </div>
                <div className="flex">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4" fill="#facc15" color="#facc15" />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">"{review.text}"</p>
              {review.image && (
                <button type="button" onClick={() => setLightboxImage(review.image)} className="mt-3 block">
                  <img src={review.image} alt={`Foto enviada por ${review.name}`} className="rounded-md w-20 h-20 object-cover border border-border hover:opacity-80 transition-opacity" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-dark text-background px-4 py-6 mt-4">
        <p className="text-center text-sm opacity-70">
          Panini Brasil Ltda. CNPJ 58.732.058/0001-00. Alameda Caiapós, 425. Tamboré/SP. 06460-110
        </p>
      </footer>

      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setLightboxImage(null); }}
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-background/90 text-foreground flex items-center justify-center hover:bg-background transition-colors"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt="Foto ampliada"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-full object-contain rounded-lg"
          />
        </div>
      )}
    </div>
  );
};

export default ProductPage;
