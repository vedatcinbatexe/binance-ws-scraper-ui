// src/components/TradingChart.tsx

import { useEffect, useRef, useState, useCallback } from "react";
import {
  createChart,
  ColorType,
  CrosshairMode,
  CandlestickSeries,
  HistogramSeries,
} from "lightweight-charts";
import type {
  IChartApi,
  ISeriesApi,
  CandlestickData,
  HistogramData,
  UTCTimestamp,
} from "lightweight-charts";
import { fetchKlines } from "../api/binance";
import { useTicker } from "../hooks/useTicker";
import type { Interval } from "../types";

interface Props {
  symbol: string;
}

const INTERVALS: { label: string; value: Interval }[] = [
  { label: "1s", value: "1s" },
  { label: "1m", value: "1m" },
  { label: "5m", value: "5m" },
  { label: "15m", value: "15m" },
  { label: "1H", value: "1h" },
  { label: "4H", value: "4h" },
  { label: "1D", value: "1d" },
  { label: "1W", value: "1w" },
];

// 🧠 Proper time bucketing
function getBucketTime(timestamp: number, interval: Interval): UTCTimestamp {
  const sec = Math.floor(timestamp / 1000);

  const map: Record<Interval, number> = {
    "1s": 1,
    "1m": 60,
    "5m": 300,
    "15m": 900,
    "1h": 3600,
    "4h": 14400,
    "1d": 86400,
    "1w": 604800,
  };

  const bucket = map[interval];
  return (Math.floor(sec / bucket) * bucket) as UTCTimestamp;
}

export function TradingChart({ symbol }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeRef = useRef<ISeriesApi<"Histogram"> | null>(null);

  // 🧠 Track current live candle
  const currentCandleRef = useRef<CandlestickData | null>(null);

  const [interval, setIntervalVal] = useState<Interval>("1h");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [ohlcv, setOhlcv] = useState({
    o: "—",
    h: "—",
    l: "—",
    c: "—",
    v: "—",
    chg: 0,
  });

  const { tick } = useTicker(symbol);

  // ── Init chart ─────────────────────────────────────────
  const initChart = useCallback(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 420,
      layout: {
        background: { type: ColorType.Solid, color: "#0d1117" },
        textColor: "#6b7280",
        fontSize: 11,
        fontFamily: "JetBrains Mono, monospace",
      },
      grid: {
        vertLines: { color: "rgba(0,255,136,0.04)" },
        horzLines: { color: "rgba(0,255,136,0.04)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
      },
      rightPriceScale: {
        borderColor: "rgba(0,255,136,0.1)",
      },
      timeScale: {
        borderColor: "rgba(0,255,136,0.1)",
        timeVisible: true,
        secondsVisible: true,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#00ff88",
      downColor: "#ff2d55",
      borderUpColor: "#00ff88",
      borderDownColor: "#ff2d55",
      wickUpColor: "#00ff88",
      wickDownColor: "#ff2d55",
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "volume",
    });

    chart.priceScale("volume").applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    chartRef.current = chart;
    candleRef.current = candleSeries;
    volumeRef.current = volumeSeries;

    const ro = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({
          width: containerRef.current.clientWidth,
        });
      }
    });

    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      candleRef.current = null;
      volumeRef.current = null;
      currentCandleRef.current = null;
    };
  }, []);

  // ── Load candles ───────────────────────────────────────
  const loadCandles = useCallback(async () => {
    if (!candleRef.current || !volumeRef.current) return;

    setLoading(true);
    setError(null);

    try {
      const candles = await fetchKlines(symbol, interval, 300);

      const candleData: CandlestickData[] = candles
        .map((c) => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
        .sort((a, b) => a.time - b.time); // ← IMPORTANT

      const volumeData: HistogramData[] = candles
        .map((c) => ({
          time: c.time as UTCTimestamp,
          value: c.volume,
          color:
            c.close >= c.open ? "rgba(0,255,136,0.25)" : "rgba(255,45,85,0.25)",
        }))
        .sort((a, b) => a.time - b.time); // ← IMPORTANT

      candleRef.current.setData(candleData);
      volumeRef.current.setData(volumeData);

      chartRef.current?.timeScale().fitContent();

      // 🧠 Sync last candle for live updates
      const last = candles[candles.length - 1];
      if (last) {
        currentCandleRef.current = {
          time: last.time as UTCTimestamp,
          open: last.open,
          high: last.high,
          low: last.low,
          close: last.close,
        };
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [symbol, interval]);

  // ── Initialize chart ─────────────────────────────────
  useEffect(() => {
    const cleanup = initChart();
    return cleanup;
  }, [initChart]);

  // ── Reload candles when interval changes ─────────────
  useEffect(() => {
    currentCandleRef.current = null; // reset current live candle
    loadCandles(); // reload candles for the new interval
  }, [interval, loadCandles]);

  // ── Live updates ─────────────────────────────────────
  useEffect(() => {
    if (!tick || !candleRef.current) return;

    const price = parseFloat(tick.price);
    const time = getBucketTime(tick.timestamp, interval);

    // get last candle from chart
    const data = candleRef.current.data ? candleRef.current.data() : [];
    const lastCandle = data[data.length - 1];

    if (!lastCandle) return;

    // live tick belongs to a new candle
    if (time > lastCandle.time) {
      const newCandle: CandlestickData = {
        time,
        open: price,
        high: price,
        low: price,
        close: price,
      };
      currentCandleRef.current = newCandle;
      candleRef.current.update(newCandle);
      return;
    }

    // live tick belongs to the current candle
    if (time === lastCandle.time) {
      const updated: CandlestickData = {
        time,
        open: lastCandle.open,
        high: Math.max(lastCandle.high, price),
        low: Math.min(lastCandle.low, price),
        close: price,
      };
      currentCandleRef.current = updated;
      candleRef.current.update(updated);
    }

    // otherwise: tick is older than last candle → ignore
  }, [tick?.timestamp, interval]);

  // ── UI ────────────────────────────────────────────────
  return (
    <div
      style={{
        background: "#0d1117",
        border: "1px solid rgba(0,255,136,0.12)",
      }}
    >
      <div style={{ padding: 8 }}>
        {INTERVALS.map((iv) => (
          <button
            key={iv.value}
            onClick={() => setIntervalVal(iv.value)}
            style={{
              marginRight: 6,
              color: interval === iv.value ? "#00ff88" : "#666",
            }}
          >
            {iv.label}
          </button>
        ))}
      </div>

      <div style={{ position: "relative" }}>
        <div ref={containerRef} style={{ width: "100%", height: 420 }} />

        {loading && (
          <div style={{ position: "absolute", inset: 0, color: "#00ff88" }}>
            Loading {symbol}...
          </div>
        )}

        {error && (
          <div style={{ position: "absolute", inset: 0, color: "#ff2d55" }}>
            Error: {error}
          </div>
        )}
      </div>
    </div>
  );
}
