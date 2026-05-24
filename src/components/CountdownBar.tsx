import { useEffect, useState } from "react";
import { Flame } from "lucide-react";

const CountdownBar = () => {
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  if (secondsLeft <= 0) {
    return (
      <div className="w-full bg-red-600 text-white py-2.5 px-4 text-center text-xs sm:text-sm font-bold shadow-sm">
        ⚠️ Últimas unidades!
      </div>
    );
  }

  return (
    <div className="w-full bg-red-600 text-white py-2.5 px-4 shadow-sm">
      <div className="flex items-center justify-center gap-2 max-w-7xl mx-auto">
        <Flame className="w-4 h-4 shrink-0" />
        <span className="text-xs sm:text-sm font-semibold">A oferta de pré-venda encerra em</span>
        <span className="font-mono font-extrabold tabular-nums text-sm sm:text-base bg-white/15 rounded px-2 py-0.5">
          {mm}:{ss}
        </span>
      </div>
    </div>
  );
};

export default CountdownBar;
