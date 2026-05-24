import { useEffect, useState } from "react";
import { X } from "lucide-react";
import albumCover from "@/assets/album-cover.png";

const NAMES = [
  "Lucas", "Mariana", "Pedro", "Juliana", "Rafael", "Camila",
  "Bruno", "Fernanda", "Gabriel", "Patrícia", "Thiago", "Larissa",
  "André", "Beatriz", "Rodrigo", "Carolina",
];

const CITIES = [
  "São Paulo/SP", "Rio de Janeiro/RJ", "Curitiba/PR", "Belo Horizonte/MG",
  "Salvador/BA", "Goiânia/GO", "Joinville/SC", "Campinas/SP",
  "Fortaleza/CE", "Porto Alegre/RS", "Recife/PE", "Brasília/DF",
];

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

const SocialProofPopup = () => {
  const [visible, setVisible] = useState(false);
  const [data, setData] = useState({ name: "", city: "" });

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout>;
    let nextTimer: ReturnType<typeof setTimeout>;

    const show = () => {
      setData({ name: pick(NAMES), city: pick(CITIES) });
      setVisible(true);
      hideTimer = setTimeout(() => {
        setVisible(false);
        const gap = 8000 + Math.random() * 4000; // 8-12s
        nextTimer = setTimeout(show, gap);
      }, 4000);
    };

    const startTimer = setTimeout(show, 5000);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(hideTimer);
      clearTimeout(nextTimer);
    };
  }, []);

  return (
    <div
      className={`fixed bottom-4 left-4 z-50 max-w-[280px] sm:max-w-xs transition-all duration-500 ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 bg-white border border-border rounded-xl shadow-lg p-2.5 sm:p-3">
        <img
          src={albumCover}
          alt="Álbum"
          className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg object-cover shrink-0"
        />
        <div className="flex-1 min-w-0">
          <p className="text-xs sm:text-sm text-foreground leading-snug">
            🚀 <span className="font-semibold">{data.name}</span> de{" "}
            <span className="font-semibold">{data.city}</span> acabou de garantir o Álbum da Copa!
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">há instantes</p>
        </div>
        <button
          onClick={() => setVisible(false)}
          aria-label="Fechar"
          className="text-muted-foreground hover:text-foreground shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default SocialProofPopup;
