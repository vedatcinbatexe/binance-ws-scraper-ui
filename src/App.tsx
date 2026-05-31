// src/App.tsx

import { StatusBar } from "./components/StatusBar";
import { PairGrid } from "./components/PairGrid";
import { TickerTape } from "./components/TickerTape";
import { ChartModal } from "./components/ChartModal";

export default function App() {
  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      {/* ── Header ── */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          height: 52,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          background: "rgba(12,12,15,0.96)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {/* Left: logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Logo mark */}
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path
                d="M6.5 1L12 4.5V9.5L6.5 13L1 9.5V4.5L6.5 1Z"
                fill="white"
                fillOpacity="0.9"
              />
              <path
                d="M6.5 4L9 5.5V8.5L6.5 10L4 8.5V5.5L6.5 4Z"
                fill="white"
                fillOpacity="0.35"
              />
            </svg>
          </div>

          {/* Wordmark */}
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 14,
                letterSpacing: "0.08em",
                color: "var(--text)",
                lineHeight: 1,
              }}
            >
              NEXUS
            </div>
            <div
              style={{
                fontSize: 9,
                letterSpacing: "0.14em",
                color: "var(--text-3)",
                lineHeight: 1,
                marginTop: 2,
              }}
            >
              TERMINAL
            </div>
          </div>

          {/* Separator */}
          <div
            style={{
              width: 1,
              height: 22,
              background: "var(--border-md)",
              margin: "0 4px",
            }}
          />

          {/* Version */}
          <span
            className="mono"
            style={{ fontSize: 10, color: "var(--text-3)", letterSpacing: "0.05em" }}
          >
            v2.4.1
          </span>
        </div>

        {/* Right: exchange tag + status */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              fontSize: 10,
              fontWeight: 500,
              color: "var(--text-3)",
              letterSpacing: "0.06em",
            }}
          >
            BINANCE WS
          </span>
          <div style={{ width: 1, height: 20, background: "var(--border)" }} />
          <StatusBar />
        </div>
      </header>

      {/* ── Ticker tape ── */}
      <TickerTape />

      {/* ── Main ── */}
      <main
        style={{
          maxWidth: 1600,
          margin: "0 auto",
          padding: "28px 24px",
        }}
      >
        <PairGrid />
      </main>

      {/* ── Chart modal ── */}
      <ChartModal />
    </div>
  );
}
