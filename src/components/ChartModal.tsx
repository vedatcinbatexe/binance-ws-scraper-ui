import { useEffect, useMemo, useCallback } from "react";
import { useDispatch } from "react-redux";
import { useSelected, useTicker } from "../hooks/useTicker";
import { setSelected } from "../store/tickerSlice";
import { TradingChart } from "./TradingChart";

function StatItem({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div>
      <div
        style={{
          color: "rgba(255,255,255,0.2)",
          fontSize: 9,
          letterSpacing: "0.15em",
          marginBottom: 3,
        }}
      >
        {label}
      </div>
      <div style={{ color, fontWeight: 700 }}>{value}</div>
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

  // ✅ hooks must always run
  useEffect(() => {
    if (!symbol) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [symbol]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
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
      ["24H HIGH", `$${Number(tick.high_24h).toFixed(4)}`, "#00ff88"],
      ["24H LOW", `$${Number(tick.low_24h).toFixed(4)}`, "#ff00aa"],
      [
        "VOLUME",
        `$${(Number(tick.quote_volume_24h) / 1e6).toFixed(1)}M`,
        "var(--cyan)",
      ],
      ["BID", tick.best_bid, "#00ff88"],
      ["ASK", tick.best_ask, "#ff00aa"],
      [
        "TRADES",
        Number(tick.trades_24h).toLocaleString(),
        "rgba(255,255,255,0.5)",
      ],
    ];
  }, [tick]);

  // ✅ SAFE: return AFTER hooks
  if (!symbol) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: "rgba(2,4,8,0.92)",
        backdropFilter: "blur(12px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1140,
          background: "#050b12",
          clipPath:
            "polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 24px 100%, 0 calc(100% - 24px))",
          border: `1px solid ${
            isUp ? "rgba(0,245,255,0.25)" : "rgba(255,0,170,0.25)"
          }`,
          boxShadow: isUp
            ? "0 0 60px rgba(0,245,255,0.08), inset 0 0 60px rgba(0,245,255,0.02)"
            : "0 0 60px rgba(255,0,170,0.08), inset 0 0 60px rgba(255,0,170,0.02)",
        }}
      >
        {/* Header */}
        <div
          className="flex justify-between items-center px-6 py-4"
          style={{
            borderBottom: `1px solid ${
              isUp ? "rgba(0,245,255,0.1)" : "rgba(255,0,170,0.1)"
            }`,
          }}
        >
          <div className="flex items-center gap-5">
            {/* Symbol */}
            <div>
              <div
                className="font-orb font-bold"
                style={{
                  fontSize: 18,
                  color: isUp ? "var(--cyan)" : "var(--magenta)",
                  letterSpacing: "0.15em",
                }}
              >
                {tick?.base ?? symbol}
                <span
                  style={{
                    color: "rgba(255,255,255,0.2)",
                    fontSize: 12,
                    marginLeft: 6,
                  }}
                >
                  /{tick?.quote}
                </span>
              </div>

              <div className="jp-bg mt-0.5" style={{ fontSize: 9 }}>
                {isUp ? "強気市場・上昇中" : "弱気市場・下降中"}
              </div>
            </div>

            {/* Price */}
            {price && (
              <div
                className="font-orb font-bold tabular-nums"
                style={{
                  fontSize: 24,
                  color: isUp ? "#00ff88" : "#ff00aa",
                }}
              >
                ${price}
              </div>
            )}

            {/* % */}
            {tick && (
              <div
                className="clip-badge px-4 py-1 font-orb font-bold"
                style={{
                  fontSize: 11,
                  background: isUp
                    ? "rgba(0,255,136,0.1)"
                    : "rgba(255,0,170,0.1)",
                  color: isUp ? "#00ff88" : "#ff00aa",
                }}
              >
                {isUp ? "▲" : "▼"} {Math.abs(pct).toFixed(2)}%
              </div>
            )}
          </div>

          <button className="cyber-btn mag font-orb" onClick={handleClose}>
            ✕ CLOSE
          </button>
        </div>

        {/* Stats */}
        {stats.length > 0 && (
          <div
            className="grid px-6 py-3 gap-4 font-tech"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              fontSize: 11,
            }}
          >
            {stats.map(([label, val, color]) => (
              <StatItem
                key={label}
                label={label as string}
                value={val as string}
                color={color as string}
              />
            ))}
          </div>
        )}

        {/* Chart */}
        <div className="p-4">
          <TradingChart symbol={symbol} />
        </div>
      </div>
    </div>
  );
}
