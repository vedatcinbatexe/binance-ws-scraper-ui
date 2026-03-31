// src/components/PairCard.tsx

import { useDispatch } from "react-redux";
import { useTicker } from "../hooks/useTicker";
import { setSelected } from "../store/tickerSlice";
import { CandleChart } from "./CandleChart";

interface Props {
  symbol: string;
}

function fmtPrice(p: string) {
  const n = parseFloat(p);
  if (n >= 10000)
    return n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  if (n >= 1) return n.toFixed(4);
  return n.toFixed(6);
}
function fmtVol(v: string) {
  const n = parseFloat(v);
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  return (n / 1e3).toFixed(1) + "K";
}

export function PairCard({ symbol }: Props) {
  const { tick, candles } = useTicker(symbol);
  const dispatch = useDispatch();

  if (!tick) {
    return (
      <div className="cyber-card p-4 animate-pulse" style={{ minHeight: 180 }}>
        <div
          style={{
            height: 10,
            background: "rgba(0,245,255,0.06)",
            borderRadius: 2,
            width: "60%",
            marginBottom: 12,
          }}
        />
        <div
          style={{
            height: 20,
            background: "rgba(0,245,255,0.04)",
            borderRadius: 2,
            width: "80%",
            marginBottom: 8,
          }}
        />
        <div
          style={{
            height: 60,
            background: "rgba(0,245,255,0.03)",
            borderRadius: 2,
          }}
        />
      </div>
    );
  }

  const pct = parseFloat(tick.price_change_pct);
  const isUp = pct >= 0;

  return (
    <div
      className={`cyber-card scanline ${isUp ? "" : "bear"} p-4`}
      onClick={() => dispatch(setSelected(symbol))}
    >
      {/* Top row */}
      <div className="flex justify-between items-start mb-2">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="font-orb font-bold"
              style={{
                fontSize: 12,
                color: isUp ? "var(--cyan)" : "var(--magenta)",
                textShadow: isUp
                  ? "0 0 8px rgba(0,245,255,0.5)"
                  : "0 0 8px rgba(255,0,170,0.5)",
                letterSpacing: "0.12em",
              }}
            >
              {tick.base}
            </span>
            <span
              style={{
                color: "rgba(255,255,255,0.2)",
                fontSize: 10,
                fontFamily: "monospace",
              }}
            >
              /{tick.quote}
            </span>
          </div>
          <div className="jp-bg mt-0.5" style={{ fontSize: 9 }}>
            {isUp ? "上昇トレンド" : "下降トレンド"}
          </div>
        </div>

        {/* Badge */}
        <div
          className="clip-badge px-3 py-0.5 font-orb font-bold"
          style={{
            fontSize: 9,
            background: isUp ? "rgba(0,255,136,0.12)" : "rgba(255,0,170,0.12)",
            color: isUp ? "#00ff88" : "#ff00aa",
            border: `1px solid ${isUp ? "rgba(0,255,136,0.3)" : "rgba(255,0,170,0.3)"}`,
            letterSpacing: "0.1em",
          }}
        >
          {isUp ? "▲" : "▼"} {Math.abs(pct).toFixed(2)}%
        </div>
      </div>

      {/* Price */}
      <div
        className="font-orb font-bold mb-2 tabular-nums"
        style={{
          fontSize: 20,
          color: isUp ? "#00ff88" : "#ff00aa",
          textShadow: isUp
            ? "0 0 16px rgba(0,255,136,0.5)"
            : "0 0 16px rgba(255,0,170,0.5)",
          letterSpacing: "0.04em",
        }}
      >
        <span style={{ fontSize: 12, opacity: 0.5, marginRight: 2 }}>$</span>
        {fmtPrice(tick.price)}
      </div>

      {/* Stats */}
      <div
        className="grid grid-cols-3 gap-1 mb-3 font-tech"
        style={{ fontSize: 10 }}
      >
        {[
          ["HI", tick.high_24h, "#00ff88"],
          ["LO", tick.low_24h, "#ff00aa"],
          ["VOL", fmtVol(tick.quote_volume_24h), "var(--cyan)"],
        ].map(([label, val, color]) => (
          <div
            key={label as string}
            className="stripe-accent px-2 py-1"
            style={{
              border: "1px solid rgba(255,255,255,0.04)",
              borderRadius: 2,
            }}
          >
            <div
              style={{
                color: "rgba(255,255,255,0.25)",
                fontSize: 8,
                letterSpacing: "0.15em",
              }}
            >
              {label}
            </div>
            <div style={{ color: color as string, fontWeight: 700 }}>
              {String(val).length > 10 ? val : val}
            </div>
          </div>
        ))}
      </div>

      {/* Candle chart */}
      <CandleChart
        candles={candles}
        width={280}
        height={64}
        bullColor={isUp ? "#00f5ff" : "#ff00aa"}
        bearColor="#ff00aa"
      />

      {/* Bid / Ask */}
      <div
        className="flex justify-between mt-2 font-tech"
        style={{
          fontSize: 10,
          borderTop: "1px solid rgba(255,255,255,0.04)",
          paddingTop: 6,
        }}
      >
        <span>
          <span style={{ color: "rgba(255,255,255,0.2)", marginRight: 4 }}>
            BID
          </span>
          <span style={{ color: "#00ff88" }}>{tick.best_bid}</span>
        </span>
        <span style={{ color: "rgba(255,255,255,0.1)" }}>·</span>
        <span>
          <span style={{ color: "rgba(255,255,255,0.2)", marginRight: 4 }}>
            ASK
          </span>
          <span style={{ color: "#ff00aa" }}>{tick.best_ask}</span>
        </span>
      </div>

      {/* Corner accent */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 14,
          width: 14,
          height: 1,
          background: isUp ? "var(--cyan)" : "var(--magenta)",
          boxShadow: `0 0 6px ${isUp ? "var(--cyan)" : "var(--magenta)"}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 14,
          left: 0,
          width: 1,
          height: 14,
          background: isUp ? "var(--cyan)" : "var(--magenta)",
          boxShadow: `0 0 6px ${isUp ? "var(--cyan)" : "var(--magenta)"}`,
        }}
      />
    </div>
  );
}
