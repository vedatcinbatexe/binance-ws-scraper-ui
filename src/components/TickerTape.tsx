// src/components/TickerTape.tsx

import { useAllTicks } from "../hooks/useTicker";

export function TickerTape() {
  const ticks = useAllTicks();
  const items = Object.values(ticks);

  if (items.length === 0) return null;

  const content = items.slice(0, 40).map((t) => {
    const pct = parseFloat(t.price_change_pct);
    const isUp = pct >= 0;
    return (
      <span
        key={t.symbol}
        className="inline-flex items-center gap-2 px-5 font-tech text-xs"
        style={{ borderRight: "1px solid rgba(0,245,255,0.08)" }}
      >
        <span style={{ color: "rgba(0,245,255,0.5)", fontSize: 9 }}>◆</span>
        <span
          className="font-orb"
          style={{ color: "#fff", fontSize: 10, letterSpacing: "0.1em" }}
        >
          {t.base}
        </span>
        <span style={{ color: isUp ? "#00ff88" : "#ff00aa" }}>
          ${parseFloat(t.price).toFixed(2)}
        </span>
        <span
          style={{
            color: isUp ? "#00ff88" : "#ff00aa",
            fontSize: 9,
            opacity: 0.8,
          }}
        >
          {isUp ? "▲" : "▼"}
          {Math.abs(pct).toFixed(2)}%
        </span>
      </span>
    );
  });

  return (
    <div
      className="overflow-hidden"
      style={{
        borderTop: "1px solid rgba(0,245,255,0.08)",
        borderBottom: "1px solid rgba(0,245,255,0.08)",
        background: "rgba(0,245,255,0.02)",
        height: 32,
        display: "flex",
        alignItems: "center",
      }}
    >
      <div className="ticker-inner" style={{ lineHeight: 1 }}>
        {content}
        {content}
      </div>
    </div>
  );
}
