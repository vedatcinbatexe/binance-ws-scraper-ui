// src/components/TickerTape.tsx

import { useAllTicks } from "../hooks/useTicker";

export function TickerTape() {
  const ticks = useAllTicks();
  const items = Object.values(ticks);

  if (items.length === 0) return null;

  const content = items.slice(0, 40).map((t) => {
    const pct = parseFloat(t.price_change_pct);
    const isUp = pct >= 0;
    const color = isUp ? "var(--up)" : "var(--down)";

    return (
      <span
        key={t.symbol}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          padding: "0 18px",
          borderRight: "1px solid var(--border)",
          height: "100%",
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "var(--text)",
            letterSpacing: "0.04em",
          }}
        >
          {t.base}
        </span>
        <span
          className="mono"
          style={{ fontSize: 11, color, fontWeight: 500 }}
        >
          ${parseFloat(t.price).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
        </span>
        <span
          className="mono"
          style={{ fontSize: 10, color, opacity: 0.75 }}
        >
          {isUp ? "+" : ""}{pct.toFixed(2)}%
        </span>
      </span>
    );
  });

  return (
    <div
      style={{
        borderTop: "1px solid var(--border)",
        borderBottom: "1px solid var(--border)",
        background: "var(--surface)",
        height: 34,
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <div className="ticker-inner">{content}{content}</div>
    </div>
  );
}
