import { useState } from "react";
import { Menu, Heart, Search, ShoppingCart } from "lucide-react";
import logo from "@/assets/panini-logo.png";
import { useCart } from "@/contexts/CartContext";
import CartDrawer from "@/components/CartDrawer";
import CountdownBar from "@/components/CountdownBar";


const StoreHeader = () => {
  const { totalItems } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 bg-background border-b border-border overflow-hidden">
        <div className="flex items-center justify-between px-4 h-16 max-w-7xl mx-auto">
          <button className="p-2 shrink-0" aria-label="Menu">
            <Menu className="w-6 h-6 text-foreground" />
          </button>

          <img src={logo} alt="Panini" className="h-24 object-contain -my-5" />

          <div className="flex items-center gap-3 shrink-0">
            <button className="p-1" aria-label="Favoritos">
              <Heart className="w-5 h-5 text-foreground" />
            </button>
            <button className="p-1" aria-label="Buscar">
              <Search className="w-5 h-5 text-foreground" />
            </button>
            <button className="p-1 relative" aria-label="Carrinho" onClick={() => setCartOpen(true)}>
              <ShoppingCart className="w-5 h-5 text-foreground" />
              <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {totalItems}
              </span>
            </button>
          </div>
        </div>
      </header>
      <CountdownBar />
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
};

export default StoreHeader;
