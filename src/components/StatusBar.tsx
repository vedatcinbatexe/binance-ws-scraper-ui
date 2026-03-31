// src/components/StatusBar.tsx

import { useStatus } from "../hooks/useTicker";

const STATUS = {
  connecting: { color: "#ffe600", jp: "セッション確立中", label: "SYNC" },
  connected: { color: "#00f5ff", jp: "ライブ接続", label: "LIVE" },
  disconnected: { color: "#ff6b00", jp: "切断された", label: "LOST" },
  error: { color: "#ff00aa", jp: "エラー検出", label: "ERR" },
};

export function StatusBar() {
  const status = useStatus();
  const s = STATUS[status];

  return (
    <div className="flex items-center gap-3">
      <span className="jp-bg text-xs" style={{ opacity: 0.5 }}>
        {s.jp}
      </span>
      <div className="flex items-center gap-2">
        <span
          className="pulse-dot w-2 h-2 rounded-full block"
          style={{ background: s.color, color: s.color }}
        />
        <span
          className="font-orb text-xs font-bold tracking-widest"
          style={{ color: s.color, textShadow: `0 0 8px ${s.color}` }}
        >
          {s.label}
        </span>
      </div>
    </div>
  );
}
