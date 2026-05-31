// src/components/StatusBar.tsx

import { useStatus } from "../hooks/useTicker";

const STATUS_MAP = {
  connecting:   { color: "var(--warn)",   label: "CONNECTING" },
  connected:    { color: "var(--up)",     label: "LIVE" },
  disconnected: { color: "var(--text-3)", label: "OFFLINE" },
  error:        { color: "var(--down)",   label: "ERROR" },
};

export function StatusBar() {
  const status = useStatus();
  const s = STATUS_MAP[status];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
      <div
        className="pulse-dot"
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: s.color,
          flexShrink: 0,
        }}
      />
      <span
        className="mono"
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: s.color,
          letterSpacing: "0.07em",
        }}
      >
        {s.label}
      </span>
    </div>
  );
}
