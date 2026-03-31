// src/hooks/useTicker.ts

import { useSelector } from "react-redux";
import type { RootState } from "../store";

export function useTicker(symbol: string) {
  const tick = useSelector((s: RootState) => s.ticker.ticks[symbol]);
  const history = useSelector((s: RootState) => s.ticker.history[symbol] ?? []);
  const candles = useSelector((s: RootState) => s.ticker.candles[symbol] ?? []);
  return { tick, history, candles };
}

export function useStatus() {
  return useSelector((s: RootState) => s.ticker.status);
}

export function useSubscribed() {
  return useSelector((s: RootState) => s.ticker.subscribed);
}

export function useAllTicks() {
  return useSelector((s: RootState) => s.ticker.ticks);
}

export function useSelected() {
  return useSelector((s: RootState) => s.ticker.selected);
}
