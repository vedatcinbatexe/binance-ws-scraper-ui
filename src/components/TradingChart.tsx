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

function fmtP(n: number): string {
  if (n >= 1000) return n.toFixed(2);
  if (n >= 1) return n.toFixed(4);
  return n.toFixed(6);
}

function fmtVol(v: string): string {
  const n = parseFloat(v);
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  return (n / 1e3).toFixed(1) + "K";
}

export function TradingChart({ symbol }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeRef = useRef<ISeriesApi<"Histogram"> | null>(null);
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
    chg: 0 as number,
  });

  const { tick } = useTicker(symbol);

  // ── Init chart ─────────────────────────────────────────
  const initChart = useCallback(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 420,
      layout: {
        background: { type: ColorType.Solid, color: "#0C0C0F" },
        textColor: "#8E909A",
        fontSize: 11,
        fontFamily: "'JetBrains Mono', monospace",
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.04)" },
        horzLines: { color: "rgba(255,255,255,0.04)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
      },
      rightPriceScale: {
        borderColor: "rgba(255,255,255,0.07)",
      },
      timeScale: {
        borderColor: "rgba(255,255,255,0.07)",
        timeVisible: true,
        secondsVisible: true,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#2ECC80",
      downColor: "#EF5353",
      borderUpColor: "#2ECC80",
      borderDownColor: "#EF5353",
      wickUpColor: "#2ECC80",
      wickDownColor: "#EF5353",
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
        chart.applyOptions({ width: containerRef.current.clientWidth });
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

  // ── Initialize chart ─────────────────────────────────
  useEffect(() => {
    const cleanup = initChart();
    return cleanup;
  }, [initChart]);

  // ── Load candles (with stale-response cancellation) ──
  useEffect(() => {
    if (!candleRef.current || !volumeRef.current) return;

    let cancelled = false;
    currentCandleRef.current = null;
    setLoading(true);
    setError(null);

    fetchKlines(symbol, interval, 300)
      .then((candles) => {
        if (cancelled) return;

        const candleData: CandlestickData[] = candles
          .map((c) => ({
            time: c.time as UTCTimestamp,
            open: c.open,
            high: c.high,
            low: c.low,
            close: c.close,
          }))
          .sort((a, b) => a.time - b.time);

        const volumeData: HistogramData[] = candles
          .map((c) => ({
            time: c.time as UTCTimestamp,
            value: c.volume ?? 0,
            color:
              c.close >= c.open
                ? "rgba(46,204,128,0.20)"
                : "rgba(239,83,83,0.20)",
          }))
          .sort((a, b) => a.time - b.time);

        candleRef.current!.setData(candleData);
        volumeRef.current!.setData(volumeData);
        chartRef.current?.timeScale().fitContent();

        const last = candles[candles.length - 1];
        if (last) {
          currentCandleRef.current = {
            time: last.time as UTCTimestamp,
            open: last.open,
            high: last.high,
            low: last.low,
            close: last.close,
          };
          setOhlcv({
            o: fmtP(last.open),
            h: fmtP(last.high),
            l: fmtP(last.low),
            c: fmtP(last.close),
            v: "—",
            chg: 0,
          });
        }

        setLoading(false);
      })
      .catch((e: any) => {
        if (!cancelled) {
          setError(e.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [symbol, interval]);

  // ── Live updates ─────────────────────────────────────
  useEffect(() => {
    // Guard: candle series not ready, or still loading historical data
    if (!tick || !candleRef.current || !currentCandleRef.current) return;

    const price = parseFloat(tick.price);
    const time  = getBucketTime(tick.timestamp, interval);
    const chg   = parseFloat(tick.price_change_pct);
    const vol   = fmtVol(tick.quote_volume_24h);

    // Use the ref (not series.data()) so we always read our own last write
    const prev = currentCandleRef.current;
    const prevTime = prev.time as UTCTimestamp;

    if (time > prevTime) {
      // Tick belongs to a new candle bucket
      const newCandle: CandlestickData = {
        time,
        open: price,
        high: price,
        low: price,
        close: price,
      };
      currentCandleRef.current = newCandle;
      candleRef.current.update(newCandle);
      setOhlcv({ o: fmtP(price), h: fmtP(price), l: fmtP(price), c: fmtP(price), v: vol, chg });
      return;
    }

    if (time === prevTime) {
      // Tick belongs to the current candle — grow high/low, update close
      const updated: CandlestickData = {
        time,
        open:  prev.open,
        high:  Math.max(prev.high, price),
        low:   Math.min(prev.low,  price),
        close: price,
      };
      currentCandleRef.current = updated;
      candleRef.current.update(updated);
      setOhlcv({
        o: fmtP(prev.open),
        h: fmtP(updated.high),
        l: fmtP(updated.low),
        c: fmtP(price),
        v: vol,
        chg,
      });
    }
    // tick.time < prev.time → out-of-order, ignore
  }, [tick, interval]);

  // ── UI ────────────────────────────────────────────────
  const upColor   = "#2ECC80";
  const downColor = "#EF5353";
  const chgColor  = ohlcv.chg >= 0 ? upColor : downColor;
  const ohlcvColors = ["var(--text-2)", upColor, downColor, chgColor];

  return (
    <div
      style={{
        background: "#0C0C0F",
        border: "1px solid var(--border)",
        borderRadius: 6,
        overflow: "hidden",
      }}
    >
      {/* ── Toolbar ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          padding: "10px 12px",
          borderBottom: "1px solid var(--border)",
          background: "var(--surface)",
        }}
      >
        {INTERVALS.map((iv) => (
          <button
            key={iv.value}
            className={`e-btn sm ${interval === iv.value ? "active" : ""}`}
            onClick={() => setIntervalVal(iv.value)}
          >
            {iv.label}
          </button>
        ))}
      </div>

      {/* ── OHLCV row ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "7px 14px",
          borderBottom: "1px solid var(--border)",
          background: "var(--surface)",
        }}
      >
        {(["O", "H", "L", "C"] as const).map((key, i) => (
          <span
            key={key}
            className="mono"
            style={{ fontSize: 11, display: "flex", gap: 5 }}
          >
            <span style={{ color: "var(--text-3)" }}>{key}</span>
            <span style={{ color: ohlcvColors[i], fontWeight: 500 }}>
              {[ohlcv.o, ohlcv.h, ohlcv.l, ohlcv.c][i]}
            </span>
          </span>
        ))}
        {ohlcv.v !== "—" && (
          <>
            <span className="mono" style={{ fontSize: 11, display: "flex", gap: 5 }}>
              <span style={{ color: "var(--text-3)" }}>V</span>
              <span style={{ color: "var(--text-2)", fontWeight: 500 }}>{ohlcv.v}</span>
            </span>
            <span
              className="mono"
              style={{ fontSize: 11, color: chgColor, fontWeight: 600, marginLeft: 4 }}
            >
              {ohlcv.chg >= 0 ? "+" : ""}{ohlcv.chg.toFixed(2)}%
            </span>
          </>
        )}
      </div>

      {/* ── Chart canvas ── */}
      <div style={{ position: "relative" }}>
        <div ref={containerRef} style={{ width: "100%", height: 420 }} />

        {loading && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-3)",
              fontSize: 12,
              background: "#0C0C0F",
            }}
          >
            Loading {symbol}…
          </div>
        )}

        {error && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--down)",
              fontSize: 12,
              background: "#0C0C0F",
            }}
          >
            Error: {error}
          </div>
        )}
      </div>
    </div>
  );
}
