"use client";
import Link from "next/link";
import { leaders } from "@/lib/data";
import { useForecast } from "@/lib/engine";
import { href } from "./market";

export function myStats(myTrades: ReturnType<typeof useForecast>["myTrades"]) {
  const done = myTrades.filter((t) => t.settled); const hit = done.filter((t) => Number(t.payout) > 0).length;
  return { count: myTrades.length, done: done.length, hit, rate: done.length ? Math.round((hit / done.length) * 100) : null };
}

export function Leaders({ limit }: { limit?: number }) {
  const { user, myTrades } = useForecast();
  const s = myStats(myTrades);
  const list = limit ? leaders.slice(0, limit) : leaders;
  return (
    <div className="panel scroll">
      <table className="tbl">
        <thead><tr><th>순위</th><th>예보관</th><th className="r">적중률</th><th className="r">판정된 예보</th><th className="r">포인트</th></tr></thead>
        <tbody>
          {list.map((l, i) => (<tr key={l.nick}><td className="num"><b>{i + 1}</b></td><td>{l.nick}</td><td className="r num"><b>{l.hit}%</b></td><td className="r num">{l.count}건</td><td className="r num">{l.points.toLocaleString()}P</td></tr>))}
          {user && (<tr style={{ background: "var(--sun-soft)" }}><td className="num">나</td><td>{user.nick}</td><td className="r num"><b>{s.rate === null ? "-" : `${s.rate}%`}</b></td><td className="r num">{s.done}건</td><td className="r num">{user.points.toLocaleString()}P</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function Resolved() {
  const { markets } = useForecast();
  const done = markets.filter((m) => m.result).slice(0, 4);
  return (
    <div className="panel">
      <table className="tbl"><tbody>
        {done.map((m) => (<tr key={m.id}><td><Link href={href(m)}><b>{m.title}</b></Link><div className="sub">{m.category} · 근거: {m.source}</div></td><td className="r"><span className={`tag ${m.result === "yes" ? "sun" : ""}`}>{m.result === "yes" ? "예" : "아니오"}</span></td></tr>))}
      </tbody></table>
    </div>
  );
}
