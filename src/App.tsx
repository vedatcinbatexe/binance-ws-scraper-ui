// src/App.tsx

import { StatusBar } from "./components/StatusBar";
import { PairGrid } from "./components/PairGrid";
import { TickerTape } from "./components/TickerTape";
import { ChartModal } from "./components/ChartModal";

const JP_LABELS = [
  "暗号通貨",
  "リアルタイム",
  "市場データ",
  "ブロックチェーン",
];

export default function App() {
  return (
    <div
      className="min-h-screen bg-grid bg-hex"
      style={{ background: "var(--bg)" }}
    >
      {/* ── Header ── */}
      <header
        className="relative px-6 py-3 flex justify-between items-center sticky top-0 z-40"
        style={{
          background: "rgba(2,4,8,0.92)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(0,245,255,0.1)",
        }}
      >
        {/* Left accent line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            background: "linear-gradient(180deg, var(--cyan), var(--magenta))",
            boxShadow: "0 0 12px var(--cyan)",
          }}
        />

        <div className="flex items-center gap-6 pl-3">
          {/* Logo */}
          <div>
            <div className="flex items-center gap-2">
              <div
                className="glitch font-orb font-black"
                data-text="NEXUS"
                style={{
                  fontSize: 20,
                  color: "var(--cyan)",
                  textShadow: "0 0 20px rgba(0,245,255,0.6)",
                  letterSpacing: "0.2em",
                }}
              >
                NEXUS
              </div>
              <div
                className="font-orb font-bold"
                style={{
                  fontSize: 14,
                  color: "var(--magenta)",
                  textShadow: "0 0 12px rgba(255,0,170,0.5)",
                  letterSpacing: "0.15em",
                }}
              >
                TERMINAL
              </div>
            </div>
            <div className="flex gap-3 mt-0.5">
              {JP_LABELS.map((l) => (
                <span key={l} className="jp-bg" style={{ fontSize: 8 }}>
                  {l}
                </span>
              ))}
            </div>
          </div>

          {/* Separator */}
          <div
            style={{ width: 1, height: 32, background: "rgba(0,245,255,0.15)" }}
          />

          {/* Version tag */}
          <div
            className="font-tech clip-badge px-3 py-0.5"
            style={{
              fontSize: 9,
              color: "var(--cyan)",
              background: "rgba(0,245,255,0.06)",
              border: "1px solid rgba(0,245,255,0.15)",
            }}
          >
            v2.4.1 // BINANCE WS
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          <span
            className="font-tech blink"
            style={{ fontSize: 10, color: "rgba(0,245,255,0.4)" }}
          >
            ▋
          </span>
          <StatusBar />
        </div>
      </header>

      {/* ── Ticker tape ── */}
      <TickerTape />

      {/* ── Main ── */}
      <main className="px-6 py-6 max-w-screen-2xl mx-auto relative z-10">
        <PairGrid />
      </main>

      {/* ── Chart modal ── */}
      <ChartModal />
    </div>
  );
}
