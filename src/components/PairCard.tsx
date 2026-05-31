// src/components/PairCard.tsx

import { useDispatch } from "react-redux";
import { useTicker } from "../hooks/useTicker";
import { setSelected } from "../store/tickerSlice";
import { CandleChart } from "./CandleChart";

interface Props {
  symbol: string;
}

function fmtPrice(p: string | number): string {
  const n = typeof p === "string" ? parseFloat(p) : p;
  if (n >= 10000) return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (n >= 1) return n.toFixed(4);
  return n.toFixed(6);
}

function fmtVol(v: string): string {
  const n = parseFloat(v);
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  return (n / 1e3).toFixed(1) + "K";
}

function SkeletonCard() {
  return (
    <div className="e-card" style={{ padding: 16, pointerEvents: "none" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
        <div className="skeleton" style={{ width: 72, height: 14 }} />
        <div className="skeleton" style={{ width: 52, height: 20 }} />
      </div>
      <div className="skeleton" style={{ width: 110, height: 26, marginBottom: 16 }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
        <div className="skeleton" style={{ height: 38 }} />
        <div className="skeleton" style={{ height: 38 }} />
        <div className="skeleton" style={{ height: 38 }} />
      </div>
      <div className="skeleton" style={{ height: 52, marginBottom: 12 }} />
      <div className="divider" style={{ marginBottom: 10 }} />
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div className="skeleton" style={{ width: 70, height: 12 }} />
        <div className="skeleton" style={{ width: 70, height: 12 }} />
      </div>
    </div>
  );
}

export function PairCard({ symbol }: Props) {
  const { tick, candles } = useTicker(symbol);
  const dispatch = useDispatch();

  if (!tick) return <SkeletonCard />;

  const pct = parseFloat(tick.price_change_pct);
  const isUp = pct >= 0;
  const accentColor = isUp ? "var(--up)" : "var(--down)";

  return (
    <div
      className="e-card"
      onClick={() => dispatch(setSelected(symbol))}
    >
      {/* Top accent bar */}
      <div
        style={{
          height: 2,
          background: accentColor,
          opacity: 0.6,
          borderRadius: "6px 6px 0 0",
        }}
      />

      <div style={{ padding: "14px 16px" }}>
        {/* Header row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: accentColor,
                opacity: 0.8,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontWeight: 600,
                fontSize: 13,
                color: "var(--text)",
                letterSpacing: "0.02em",
              }}
            >
              {tick.base}
            </span>
            <span style={{ fontSize: 11, color: "var(--text-3)" }}>
              /{tick.quote}
            </span>
          </div>
          <span className={isUp ? "badge badge-up" : "badge badge-down"}>
            {isUp ? "▲" : "▼"} {Math.abs(pct).toFixed(2)}%
          </span>
        </div>

        {/* Price */}
        <div
          className="mono"
          style={{
            fontSize: 22,
            fontWeight: 600,
            color: accentColor,
            letterSpacing: "-0.02em",
            marginBottom: 14,
            lineHeight: 1,
          }}
        >
          ${fmtPrice(tick.price)}
        </div>

        {/* Stats grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 8,
            marginBottom: 14,
          }}
        >
          {[
            ["24H HI",  fmtPrice(tick.high_24h),          "var(--up)"],
            ["24H LO",  fmtPrice(tick.low_24h),            "var(--down)"],
            ["VOLUME",  fmtVol(tick.quote_volume_24h),     "var(--text-2)"],
          ].map(([label, val, color]) => (
            <div
              key={label}
              style={{
                background: "var(--surface-2)",
                borderRadius: 4,
                padding: "6px 8px",
                border: "1px solid var(--border)",
              }}
            >
              <div className="stat-label">{label}</div>
              <div className="stat-value" style={{ color }}>{val}</div>
            </div>
          ))}
        </div>

        {/* Mini candle chart */}
        <div style={{ marginBottom: 10 }}>
          <CandleChart
            candles={candles}
            width={280}
            height={52}
            bullColor="#2ECC80"
            bearColor="#EF5353"
          />
        </div>

        {/* Bid / Ask */}
        <div className="divider" style={{ marginBottom: 10 }} />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 11,
          }}
        >
          <span>
            <span style={{ color: "var(--text-3)", marginRight: 5 }}>BID</span>
            <span className="mono" style={{ color: "var(--up)", fontWeight: 500 }}>
              {tick.best_bid}
            </span>
          </span>
          <span style={{ color: "var(--border-md)" }}>·</span>
          <span>
            <span style={{ color: "var(--text-3)", marginRight: 5 }}>ASK</span>
            <span className="mono" style={{ color: "var(--down)", fontWeight: 500 }}>
              {tick.best_ask}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
