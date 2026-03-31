// src/components/PairGrid.tsx

import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSubscribed, useAllTicks } from "../hooks/useTicker";
import { subscribe } from "../store/tickerSlice";
import { PairCard } from "./PairCard";

const PAGE_SIZE = 40;
const QUOTE_TABS = ["ALL", "USDT", "BTC", "ETH", "BNB"];
const SORT_OPTIONS = [
  { label: "VOL", value: "vol" },
  { label: "% CHG", value: "pct" },
  { label: "A → Z", value: "alpha" },
] as const;

type SortKey = "vol" | "pct" | "alpha";

export function PairGrid() {
  const subscribed = useSubscribed();
  const ticks = useAllTicks();
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");
  const [quote, setQuote] = useState("ALL");
  const [sort, setSort] = useState<SortKey>("vol");
  const [page, setPage] = useState(1);
  const [newPair, setNewPair] = useState("");

  useEffect(() => {
    setPage(1);
  }, [search, quote, sort]);

  const gainers = subscribed.filter(
    (s) => ticks[s] && parseFloat(ticks[s].price_change_pct) > 0,
  ).length;
  const losers = subscribed.filter(
    (s) => ticks[s] && parseFloat(ticks[s].price_change_pct) < 0,
  ).length;

  let filtered = subscribed.filter((s) => {
    const matchQ = quote === "ALL" || s.endsWith(quote);
    const matchS = s.includes(search.toUpperCase());
    return matchQ && matchS;
  });

  filtered = [...filtered].sort((a, b) => {
    const ta = ticks[a],
      tb = ticks[b];
    if (!ta || !tb) return 0;
    if (sort === "vol")
      return parseFloat(tb.quote_volume_24h) - parseFloat(ta.quote_volume_24h);
    if (sort === "pct")
      return parseFloat(tb.price_change_pct) - parseFloat(ta.price_change_pct);
    return a.localeCompare(b);
  });

  const paginated = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = paginated.length < filtered.length;

  function addPair() {
    const sym = newPair.toUpperCase().trim();
    if (sym) {
      dispatch(subscribe(sym));
      setNewPair("");
    }
  }

  return (
    <div>
      {/* ── Stats row ── */}
      <div
        className="flex items-center gap-6 mb-4 font-tech"
        style={{ fontSize: 11 }}
      >
        {[
          ["TRACKING", subscribed.length, "var(--cyan)"],
          ["GAINERS", gainers, "#00ff88"],
          ["LOSERS", losers, "#ff00aa"],
          ["LOADED", Object.keys(ticks).length, "rgba(255,255,255,0.4)"],
        ].map(([label, val, color]) => (
          <div key={label as string} className="flex items-center gap-2">
            <span
              style={{
                color: "rgba(255,255,255,0.2)",
                letterSpacing: "0.15em",
              }}
            >
              {label}
            </span>
            <span
              className="font-orb font-bold"
              style={{ color: color as string }}
            >
              {val}
            </span>
          </div>
        ))}
        <div className="flex-1" />
        <span className="jp-bg">リアルタイム市場データ</span>
      </div>

      {/* ── Controls ── */}
      <div className="flex flex-wrap gap-2 mb-5 items-center">
        {/* Search */}
        <div className="relative" style={{ flex: "1 1 160px", maxWidth: 220 }}>
          <span
            className="font-tech absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "rgba(0,245,255,0.4)", fontSize: 11 }}
          >
            ⌕
          </span>
          <input
            className="cyber-input"
            style={{ paddingLeft: 28 }}
            placeholder="SEARCH..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Quote filter */}
        <div className="flex gap-1">
          {QUOTE_TABS.map((q) => (
            <button
              key={q}
              className={`cyber-btn ${quote === q ? "active" : ""}`}
              onClick={() => setQuote(q)}
            >
              {q}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex gap-1">
          {SORT_OPTIONS.map((s) => (
            <button
              key={s.value}
              className={`cyber-btn mag ${sort === s.value ? "active" : ""}`}
              onClick={() => setSort(s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Add pair */}
        <div className="flex gap-1">
          <input
            className="cyber-input"
            style={{ width: 120 }}
            placeholder="ADD PAIR"
            value={newPair}
            onChange={(e) => setNewPair(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addPair()}
          />
          <button className="cyber-btn active" onClick={addPair}>
            + ADD
          </button>
        </div>
      </div>

      {/* ── Grid ── */}
      <div
        className="grid gap-3"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        }}
      >
        {paginated.map((sym) => (
          <PairCard key={sym} symbol={sym} />
        ))}
      </div>

      {/* ── Load more ── */}
      {hasMore && (
        <div className="flex justify-center mt-8">
          <button
            className="cyber-btn active font-orb"
            style={{ padding: "10px 32px", fontSize: 11 }}
            onClick={() => setPage((p) => p + 1)}
          >
            LOAD MORE · {filtered.length - paginated.length} REMAINING
          </button>
        </div>
      )}
    </div>
  );
}
