// src/api/binance.ts

import type { Candle, Interval } from "../types";

const BASE = "http://localhost:8080";

export async function fetchKlines(
  symbol: string,
  interval: Interval,
  limit: number = 200,
): Promise<Candle[]> {
  const url = `${BASE}/klines/${symbol}/${interval}?limit=${limit}`;
  const res = await fetch(url);

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }

  const data = await res.json();

  // Our server already normalized the fields
  return data.candles as Candle[];
}
