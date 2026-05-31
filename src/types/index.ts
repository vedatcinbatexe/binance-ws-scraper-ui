// src/types/index.ts

export interface PriceTick {
  symbol: string;
  base: string;
  quote: string;
  price: string;
  price_change_pct: string;
  high_24h: string;
  low_24h: string;
  volume_24h: string;
  quote_volume_24h: string;
  best_bid: string;
  best_ask: string;
  trades_24h: number;
  timestamp: number;
}

export interface Candle {
  time: number; // minute-level unix ms
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export type Interval = "1s" | "1m" | "5m" | "15m" | "1h" | "4h" | "1d" | "1w";

export type WsMessage =
  | { type: "snapshot"; pairs: PriceTick[] }
  | ({ type: "tick" } & PriceTick)
  | { type: "subscribed"; symbol: string }
  | { type: "pong" };

export type ClientMsg =
  | { type: "subscribe"; symbols: string[] }
  | { type: "unsubscribe"; symbols: string[] }
  | { type: "get_snapshot" }
  | { type: "ping" };

export type ConnectionStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";
