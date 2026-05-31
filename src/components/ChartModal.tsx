// src/components/ChartModal.tsx

import { useEffect, useMemo, useCallback } from "react";
import { useDispatch } from "react-redux";
import { useSelected, useTicker } from "../hooks/useTicker";
import { setSelected } from "../store/tickerSlice";
import { TradingChart } from "./TradingChart";

function StatCell({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div
      style={{
        padding: "10px 16px",
        borderRight: "1px solid var(--border)",
      }}
    >
      <div className="stat-label">{label}</div>
      <div
        className="stat-value"
        style={{ color: color ?? "var(--text-2)", fontSize: 13 }}
      >
        {value}
      </div>
    </div>
  );
}

export function ChartModal() {
  const symbol = useSelected();
  const dispatch = useDispatch();
  const { tick } = useTicker(symbol ?? "");

  const handleClose = useCallback(() => {
    dispatch(setSelected(null));
  }, [dispatch]);

  useEffect(() => {
    if (!symbol) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [symbol]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [handleClose]);

  const pct = useMemo(() => {
    const val = parseFloat(tick?.price_change_pct ?? "0");
    return isNaN(val) ? 0 : val;
  }, [tick]);

  const isUp = pct >= 0;

  const price = useMemo(() => {
    if (!tick) return null;
    const val = parseFloat(tick.price);
    if (isNaN(val)) return "--";
    return val.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });
  }, [tick]);

  const stats = useMemo(() => {
    if (!tick) return [];
    return [
      { label: "24H HIGH",  value: `$${Number(tick.high_24h).toFixed(4)}`,                 color: "var(--up)" },
      { label: "24H LOW",   value: `$${Number(tick.low_24h).toFixed(4)}`,                  color: "var(--down)" },
      { label: "VOLUME",    value: `$${(Number(tick.quote_volume_24h) / 1e6).toFixed(1)}M`, color: "var(--text-2)" },
      { label: "BID",       value: tick.best_bid,                                           color: "var(--up)" },
      { label: "ASK",       value: tick.best_ask,                                           color: "var(--down)" },
      { label: "TRADES",    value: Number(tick.trades_24h).toLocaleString(),                color: "var(--text-2)" },
    ];
  }, [tick]);

  if (!symbol) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        background: "rgba(0,0,0,0.72)",
        backdropFilter: "blur(10px)",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1140,
          background: "var(--surface)",
          border: "1px solid var(--border-md)",
          borderRadius: 8,
          boxShadow: "0 32px 80px rgba(0,0,0,0.65)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* ── Modal header ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 20px",
            borderBottom: "1px solid var(--border)",
            gap: 16,
          }}
        >
          {/* Left: symbol + price + badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            {/* Symbol block */}
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: 16,
                    color: "var(--text)",
                    letterSpacing: "0.04em",
                  }}
                >
                  {tick?.base ?? symbol}
                </span>
                <span style={{ fontSize: 12, color: "var(--text-3)" }}>
                  /{tick?.quote}
                </span>
              </div>
              <div
                className="mono"
                style={{ fontSize: 9, color: "var(--text-3)", letterSpacing: "0.10em", marginTop: 2 }}
              >
                {symbol}
              </div>
            </div>

            {/* Separator */}
            <div style={{ width: 1, height: 28, background: "var(--border)" }} />

            {/* Price */}
            {price && (
              <div
                className="mono"
                style={{
                  fontSize: 28,
                  fontWeight: 600,
                  color: isUp ? "var(--up)" : "var(--down)",
                  letterSpacing: "-0.025em",
                  lineHeight: 1,
                }}
              >
                ${price}
              </div>
            )}

            {/* Change badge */}
            {tick && (
              <span className={isUp ? "badge badge-up" : "badge badge-down"}>
                {isUp ? "▲" : "▼"}&nbsp;{Math.abs(pct).toFixed(2)}%
              </span>
            )}
          </div>

          {/* Close button */}
          <button
            className="e-btn danger"
            onClick={handleClose}
            style={{ flexShrink: 0 }}
          >
            ✕&nbsp; Close
          </button>
        </div>

        {/* ── Stats row ── */}
        {stats.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, 1fr)",
              borderBottom: "1px solid var(--border)",
              background: "var(--bg)",
            }}
          >
            {stats.map((s) => (
              <StatCell
                key={s.label}
                label={s.label}
                value={s.value}
                color={s.color}
              />
            ))}
          </div>
        )}

        {/* ── Chart ── */}
        <div style={{ padding: 16 }}>
          <TradingChart symbol={symbol} />
        </div>
      </div>
    </div>
  );
}
