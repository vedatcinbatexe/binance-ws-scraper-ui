// src/components/CandleChart.tsx

import type { Candle } from "../types";

interface Props {
  candles: Candle[];
  width?: number;
  height?: number;
  bullColor?: string;
  bearColor?: string;
}

export function CandleChart({
  candles,
  width = 300,
  height = 56,
  bullColor = "#2ECC80",
  bearColor = "#EF5353",
}: Props) {
  if (candles.length < 2) return null;

  const pad = { top: 4, bottom: 4, left: 2, right: 2 };
  const chartW = width - pad.left - pad.right;
  const chartH = height - pad.top - pad.bottom;

  const allPrices = candles.flatMap((c) => [c.high, c.low]);
  const minP = Math.min(...allPrices);
  const maxP = Math.max(...allPrices);
  const range = maxP - minP || 1;

  const toY = (p: number) =>
    pad.top + chartH - ((p - minP) / range) * chartH;

  const candleW = Math.max(2, chartW / candles.length - 1.5);

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
    >
      {candles.map((c, i) => {
        const x = pad.left + i * (chartW / candles.length);
        const cx = x + candleW / 2;
        const isUp = c.close >= c.open;
        const color = isUp ? bullColor : bearColor;

        const bodyTop = toY(Math.max(c.open, c.close));
        const bodyBot = toY(Math.min(c.open, c.close));
        const bodyH = Math.max(1, bodyBot - bodyTop);

        return (
          <g key={i}>
            <line
              x1={cx} y1={toY(c.high)}
              x2={cx} y2={toY(c.low)}
              stroke={color}
              strokeWidth={0.8}
              opacity={0.5}
            />
            <rect
              x={x}
              y={bodyTop}
              width={candleW}
              height={bodyH}
              fill={isUp ? "transparent" : color}
              stroke={color}
              strokeWidth={0.8}
              opacity={0.85}
            />
          </g>
        );
      })}
    </svg>
  );
}
