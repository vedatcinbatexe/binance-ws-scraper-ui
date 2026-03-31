// src/store/tickerSlice.ts

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Candle, ConnectionStatus, PriceTick } from "../types";

const MAX_HISTORY = 60;
const MAX_CANDLES = 60; // 60 one-minute candles

interface TickerState {
  ticks: Record<string, PriceTick>;
  history: Record<string, number[]>;
  candles: Record<string, Candle[]>;
  status: ConnectionStatus;
  subscribed: string[];
  selected: string | null; // which pair is expanded
}

export const DEFAULT_PAIRS = [
  // Top caps
  "BTCUSDT",
  "ETHUSDT",
  "BNBUSDT",
  "SOLUSDT",
  "XRPUSDT",
  "ADAUSDT",
  "AVAXUSDT",
  "DOGEUSDT",
  "DOTUSDT",
  "MATICUSDT",
  // DeFi
  "LINKUSDT",
  "UNIUSDT",
  "AAVEUSDT",
  "MKRUSDT",
  "SNXUSDT",
  "CRVUSDT",
  "COMPUSDT",
  "SUSHIUSDT",
  "YFIUSDT",
  "1INCHUSDT",
  // Layer 2
  "ARBUSDT",
  "OPUSDT",
  "STRKUSDT",
  "ZKSYNCUSDT",
  // Gaming / NFT
  "AXSUSDT",
  "SANDUSDT",
  "MANAUSDT",
  "GALAUSDT",
  "ENJUSDT",
  // Others
  "LTCUSDT",
  "BCHUSDT",
  "ETCUSDT",
  "FILUSDT",
  "ATOMUSDT",
  "NEARUSDT",
  "ALGOUSDT",
  "ICPUSDT",
  "APTUSDT",
  "SUIUSDT",

  "BTCEUR",
];

const initialState: TickerState = {
  ticks: {},
  history: {},
  candles: {},
  status: "connecting",
  subscribed: DEFAULT_PAIRS,
  selected: null,
};

function getMinuteTs(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function buildCandle(price: number, time: number): Candle {
  return { time, open: price, high: price, low: price, close: price };
}

const tickerSlice = createSlice({
  name: "ticker",
  initialState,
  reducers: {
    tickReceived(state, action: PayloadAction<PriceTick>) {
      const tick = action.payload;
      const price = parseFloat(tick.price);
      const time = getMinuteTs();

      state.ticks[tick.symbol] = tick;

      // History
      if (!state.history[tick.symbol]) state.history[tick.symbol] = [];
      state.history[tick.symbol].push(price);
      if (state.history[tick.symbol].length > MAX_HISTORY) {
        state.history[tick.symbol].shift();
      }

      // Candles — build 1-minute OHLC from ticks
      if (!state.candles[tick.symbol]) state.candles[tick.symbol] = [];
      const candles = state.candles[tick.symbol];
      const last = candles[candles.length - 1];

      if (!last || last.time !== time) {
        // New minute — new candle
        // Close the previous candle at last price
        if (last) last.close = price;
        candles.push(buildCandle(price, time));
        if (candles.length > MAX_CANDLES) candles.shift();
      } else {
        // Same minute — update current candle
        last.close = price;
        if (price > last.high) last.high = price;
        if (price < last.low) last.low = price;
      }
    },

    snapshotReceived(state, action: PayloadAction<PriceTick[]>) {
      const time = getMinuteTs();
      action.payload.forEach((tick) => {
        state.ticks[tick.symbol] = tick;
        const price = parseFloat(tick.price);
        if (!state.history[tick.symbol]) {
          state.history[tick.symbol] = [price];
        }
        if (!state.candles[tick.symbol]) {
          state.candles[tick.symbol] = [buildCandle(price, time)];
        }
      });
    },

    statusChanged(state, action: PayloadAction<ConnectionStatus>) {
      state.status = action.payload;
    },

    subscribe(state, action: PayloadAction<string>) {
      const sym = action.payload.toUpperCase();
      if (!state.subscribed.includes(sym)) state.subscribed.push(sym);
    },

    unsubscribe(state, action: PayloadAction<string>) {
      state.subscribed = state.subscribed.filter((s) => s !== action.payload);
    },

    setSelected(state, action: PayloadAction<string | null>) {
      state.selected = action.payload;
    },
  },
});

export const {
  tickReceived,
  snapshotReceived,
  statusChanged,
  subscribe,
  unsubscribe,
  setSelected,
} = tickerSlice.actions;

export default tickerSlice.reducer;
