// src/components/PairGrid.tsx

import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSubscribed, useAllTicks } from "../hooks/useTicker";
import { subscribe } from "../store/tickerSlice";
import { PairCard } from "./PairCard";

const PAGE_SIZE = 40;
const QUOTE_TABS = ["ALL", "USDT", "BTC", "ETH", "BNB"];
const SORT_OPTIONS = [
  { label: "Volume", value: "vol" },
  { label: "% Change", value: "pct" },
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

  const loaded = Object.keys(ticks).length;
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
    const ta = ticks[a], tb = ticks[b];
    if (!ta || !tb) return 0;
    if (sort === "vol") return parseFloat(tb.quote_volume_24h) - parseFloat(ta.quote_volume_24h);
    if (sort === "pct") return parseFloat(tb.price_change_pct) - parseFloat(ta.price_change_pct);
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
      {/* ── Section header ── */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: "var(--text)",
              letterSpacing: "-0.01em",
              marginBottom: 4,
            }}
          >
            Markets
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12, color: "var(--text-3)" }}>
            <span>{subscribed.length} pairs tracked</span>
            <span style={{ color: "var(--border-md)" }}>·</span>
            <span style={{ color: "var(--up)" }}>▲ {gainers} gainers</span>
            <span style={{ color: "var(--border-md)" }}>·</span>
            <span style={{ color: "var(--down)" }}>▼ {losers} losers</span>
            <span style={{ color: "var(--border-md)" }}>·</span>
            <span>{loaded} loaded</span>
          </div>
        </div>
      </div>

      {/* ── Controls ── */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          alignItems: "center",
          marginBottom: 16,
          padding: "12px 14px",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 8,
        }}
      >
        {/* Search */}
        <div style={{ position: "relative", flex: "1 1 160px", maxWidth: 220 }}>
          <span
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-3)",
              fontSize: 14,
              lineHeight: 1,
              pointerEvents: "none",
            }}
          >
            ⌕
          </span>
          <input
            className="e-input"
            style={{ paddingLeft: 30 }}
            placeholder="Search markets…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Separator */}
        <div style={{ width: 1, height: 24, background: "var(--border)" }} />

        {/* Quote filter */}
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {QUOTE_TABS.map((q) => (
            <button
              key={q}
              className={`e-btn sm ${quote === q ? "active" : ""}`}
              onClick={() => setQuote(q)}
            >
              {q}
            </button>
          ))}
        </div>

        {/* Separator */}
        <div style={{ width: 1, height: 24, background: "var(--border)" }} />

        {/* Sort */}
        <div style={{ display: "flex", gap: 4 }}>
          {SORT_OPTIONS.map((s) => (
            <button
              key={s.value}
              className={`e-btn sm ${sort === s.value ? "active" : ""}`}
              onClick={() => setSort(s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Spacer */}
        <div style={{ flex: 1, minWidth: 8 }} />

        {/* Add pair */}
        <div style={{ display: "flex", gap: 6 }}>
          <input
            className="e-input"
            style={{ width: 120 }}
            placeholder="Symbol…"
            value={newPair}
            onChange={(e) => setNewPair(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addPair()}
          />
          <button
            className="e-btn"
            onClick={addPair}
            style={{
              borderColor: "rgba(79,126,247,0.3)",
              color: "var(--accent)",
            }}
          >
            + Add
          </button>
        </div>
      </div>

      {/* ── Grid ── */}
      <div
        style={{
          display: "grid",
          gap: 12,
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        }}
      >
        {paginated.map((sym) => (
          <PairCard key={sym} symbol={sym} />
        ))}
      </div>

      {/* ── Load more ── */}
      {hasMore && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 32 }}>
          <button
            className="e-btn"
            style={{ padding: "10px 28px", fontSize: 12 }}
            onClick={() => setPage((p) => p + 1)}
          >
            Load more &nbsp;·&nbsp; {filtered.length - paginated.length} remaining
          </button>
        </div>
      )}
    </div>
  );
}
