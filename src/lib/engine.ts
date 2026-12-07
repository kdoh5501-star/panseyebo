"use client";
// 예보 엔진. 데모 모드에서는 브라우저 저장소로, 수퍼베이스 연결 시에는 markets/trades 테이블과 RPC로 동작합니다.
import { useMemo } from "react";
import { markets as base, type Market, rnd } from "./data";
import { apply, prob, seedQ, sharesFor, type Q } from "./lmsr";
import { isLive, rpc, useRows, useSession, useStored, type Row } from "./store";

export type Side = "yes" | "no";
export const today = () => new Date().toISOString().slice(0, 10);
export const dday = (date: string) => Math.round((new Date(date).getTime() - new Date(today()).getTime()) / 86400000);

/** 공직선거법상 여론조사 공표 금지 기간(선거일 전 6일~투표 마감)에는 선거 질문의 확률을 숨깁니다. */
export function isBlackout(m: Market) { if (!m.electionDate || m.result) return false; const n = dday(m.electionDate); return n >= 0 && n <= 6; }
export const isOpen = (m: Market) => !m.result && dday(m.closes) >= 0;

export function useMarkets() {
  const [custom] = useStored<Market[]>("ps:markets", []);
  const [results] = useStored<Record<string, Side>>("ps:results", {});
  const { rows: live } = useRows("markets");
  return useMemo(() => {
    if (isLive && live.length) return live.map((r) => ({ id: String(r.id), category: r.category, title: r.title, desc: r.description ?? "", rule: r.rule, source: r.source, closes: String(r.closes), seed: Number(r.seed), volume: Number(r.volume ?? 0), people: Number(r.people ?? 0), result: r.result ?? undefined, electionDate: r.election_date ?? undefined, qy: Number(r.q_yes), qn: Number(r.q_no) } as unknown as Market & { qy: number; qn: number }));
    return [...custom, ...base].map((m) => (results[m.id] ? { ...m, result: results[m.id] } : m));
  }, [custom, results, live]);
}

export function stateOf(m: Market, trades: Row[]): Q {
  const live = m as Market & { qy?: number; qn?: number };
  if (live.qy !== undefined) return { y: live.qy, n: live.qn ?? 0 };
  let q = seedQ(m.seed);
  for (const t of [...trades].reverse()) if (t.market === m.id) q = apply(q, t.side as Side, Number(t.shares));
  return q;
}

/** 지난 30일 확률 흐름(예시). 마지막 값은 현재 확률과 같습니다. */
export function history(m: Market, now: number) {
  const n = 30; const k = Number(m.id.replace(/\D/g, "")) || 7; let p = Math.min(0.9, Math.max(0.1, now + (rnd(k) - 0.5) * 0.3));
  const out: number[] = [];
  for (let i = 0; i < n; i++) { out.push(p); p += (now - p) * 0.12 + (rnd(k * 31 + i) - 0.5) * 0.07; p = Math.min(0.97, Math.max(0.03, p)); }
  out.push(now); return out;
}

export function useForecast() {
  const session = useSession();
  const all = useRows("trades");
  const mine = useRows("trades", { mine: true });
  const markets = useMarkets();
  const place = async (m: Market, side: Side, points: number): Promise<string | null> => {
    const u = session.user;
    if (!u) return "로그인한 뒤 참여할 수 있습니다.";
    if (!isOpen(m)) return "참여가 마감된 질문입니다.";
    if (isBlackout(m)) return "선거일 전 6일 동안은 선거 질문에 참여할 수 없습니다.";
    if (!Number.isFinite(points) || points < 10) return "10포인트부터 참여할 수 있습니다.";
    if (points > 500) return "한 번에 500포인트까지 쓸 수 있습니다.";
    if (points > u.points) return "예보 포인트가 부족합니다.";
    const shares = Math.round(sharesFor(stateOf(m, all.rows), side, points) * 100) / 100;
    return rpc("place_prediction", { p_market: m.id, p_side: side, p_points: points }, () => {
      all.insert({ market: m.id, side, points, shares, settled: false });
      session.addPointsLocal(-points);
    });
  };
  return { ...session, markets, trades: all.rows, myTrades: isLive ? mine.rows : all.rows.filter((t) => t.user_id === "local"), place, updateTrade: all.update };
}
export const pct = (p: number) => Math.round(p * 100);
export const probOf = (m: Market, trades: Row[]) => prob(stateOf(m, trades));
