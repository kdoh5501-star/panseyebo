"use client";
import Link from "next/link";
import { useState } from "react";
import type { Market } from "@/lib/data";
import { categories } from "@/lib/data";
import { dday, history, isBlackout, isOpen, pct, probOf, stateOf, useForecast, type Side } from "@/lib/engine";
import { sharesFor } from "@/lib/lmsr";
import type { Row } from "@/lib/store";
import { Weather, weatherOf } from "./weather";

export const href = (m: Market) => `/forecast/view?id=${m.id}`;
export function due(m: Market) { if (m.result) return "판정 완료"; const n = dday(m.closes); return n < 0 ? "판정 대기" : n === 0 ? "오늘 마감" : `마감 ${n}일 전`; }
const joined = (m: Market, trades: Row[]) => m.people + new Set(trades.filter((t) => t.market === m.id).map((t) => t.user_id)).size;

export function MarketRow({ m, trades }: { m: Market; trades: Row[] }) {
  const p = probOf(m, trades); const hide = isBlackout(m);
  return (
    <Link href={href(m)} className="mrow">
      <Weather p={m.result ? (m.result === "yes" ? 1 : 0) : p} hidden={hide} />
      <div>
        <div className="t">{m.title}</div>
        <div className="m"><span className="tag">{m.category}</span><span>{due(m)}</span><span className="num">{joined(m, trades).toLocaleString()}명 참여</span></div>
      </div>
      <div className="side">
        {m.result ? <div className="result">결과 <span className={`tag ${m.result === "yes" ? "sun" : ""}`}>{m.result === "yes" ? "예" : "아니오"}</span></div>
          : hide ? <div className="hold">선거일 전 6일간<br />확률을 표시하지 않습니다</div>
          : <div className="gauge"><div className="bar" aria-hidden><i style={{ width: `${pct(p)}%` }} /></div><div className="v num">{pct(p)}<small>%</small></div></div>}
      </div>
    </Link>
  );
}

export function MarketList({ limit, withFilter = true }: { limit?: number; withFilter?: boolean }) {
  const { markets, trades } = useForecast();
  const [cat, setCat] = useState("전체"); const [tab, setTab] = useState<"open" | "done">("open");
  let list = markets.filter((m) => (tab === "open" ? !m.result : !!m.result)).filter((m) => cat === "전체" || m.category === cat);
  list = [...list].sort((a, b) => (tab === "open" ? a.closes.localeCompare(b.closes) : b.closes.localeCompare(a.closes)));
  if (limit) list = list.slice(0, limit);
  return (
    <div className="stack">
      {withFilter && (<div className="chips" role="group" aria-label="질문 걸러 보기">
        <button className="chip" aria-pressed={tab === "open"} onClick={() => setTab("open")}>진행 중</button>
        <button className="chip" aria-pressed={tab === "done"} onClick={() => setTab("done")}>판정 완료</button>
        <span style={{ width: 1, background: "var(--line-strong)", flex: "none" }} />
        {["전체", ...categories].map((c) => <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
      </div>)}
      {list.length ? <div className="rows">{list.map((m) => <MarketRow key={m.id} m={m} trades={trades} />)}</div>
        : <div className="panel empty">이 조건에 맞는 질문이 아직 없습니다.<br /><Link className="btn small" href="/propose">질문 제안하기</Link></div>}
    </div>
  );
}

export function Board() {
  const { markets, trades } = useForecast();
  const open = markets.filter((m) => isOpen(m) && !isBlackout(m));
  const top = [...open].sort((a, b) => b.volume - a.volume)[0];
  if (!top) return null;
  const p = probOf(top, trades);
  const soon = [...open].filter((m) => m.id !== top.id).sort((a, b) => a.closes.localeCompare(b.closes)).slice(0, 4);
  const d = new Date();
  return (
    <section className="board" aria-label="오늘의 판세">
      <div className="lead-q">
        <div className="when">{d.getMonth() + 1}월 {d.getDate()}일 오늘, 참여가 가장 많은 질문</div>
        <h1>{top.title}</h1>
        <div className="reading">
          <Weather p={p} size={84} />
          <div className="big num">{pct(p)}<small>%</small></div>
          <div className="say"><b>{weatherOf(p)}</b>참여자들이 본 &lsquo;예&rsquo; 가능성</div>
        </div>
        <div className="acts"><Link className="btn yes" href={href(top)}>내 예보 남기기</Link><Link className="btn ghost" href="/guide">확률은 어떻게 정해지나요</Link></div>
      </div>
      <div className="week">
        <h2>마감이 가까운 질문</h2>
        {soon.map((m) => { const q = probOf(m, trades); return (<Link key={m.id} href={href(m)}><Weather p={q} size={34} /><div><div className="t">{m.title}</div><div className="d">{due(m)}</div></div><div className="p num">{pct(q)}%</div></Link>); })}
      </div>
    </section>
  );
}

export function Spark({ m, p, w = 640, h = 180 }: { m: Market; p: number; w?: number; h?: number }) {
  const pts = history(m, p); const x = (i: number) => (i / (pts.length - 1)) * (w - 44) + 4; const y = (v: number) => (1 - v) * (h - 28) + 8;
  const line = pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label={`지난 30일 확률 흐름, 현재 ${pct(p)}%`}>
      {[0, 0.5, 1].map((g) => (<g key={g}><line x1="4" x2={w - 40} y1={y(g)} y2={y(g)} stroke="var(--line)" strokeDasharray={g === 0.5 ? "4 4" : undefined} /><text x={w - 34} y={y(g) + 4} fontSize="12" fill="var(--sub)">{g * 100}%</text></g>))}
      <path d={`${line} L${x(pts.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`} fill="var(--sun-soft)" />
      <path d={line} fill="none" stroke="var(--sun)" strokeWidth="3" strokeLinejoin="round" />
      <circle cx={x(pts.length - 1)} cy={y(p)} r="5" fill="var(--ink)" />
      <text x="4" y={h - 2} fontSize="12" fill="var(--sub)">30일 전</text><text x={w - 40} y={h - 2} fontSize="12" fill="var(--sub)" textAnchor="end">오늘</text>
    </svg>
  );
}

export function TradeBox({ m }: { m: Market }) {
  const { user, trades, place } = useForecast();
  const [side, setSide] = useState<Side>("yes"); const [pts, setPts] = useState(50); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const p = probOf(m, trades);
  if (m.result) return (<div className="panel pad trade"><h3>판정이 끝난 질문입니다</h3><p className="sub" style={{ marginTop: 6 }}>결과는 &lsquo;{m.result === "yes" ? "예" : "아니오"}&rsquo;입니다. 맞힌 참여자에게 몫 1개당 1포인트가 지급됐습니다.</p></div>);
  if (!isOpen(m)) return (<div className="panel pad trade"><h3>참여가 마감됐습니다</h3><p className="sub" style={{ marginTop: 6 }}>판정 기준 자료가 나오면 결과를 확정하고 포인트를 정산합니다.</p></div>);
  if (isBlackout(m)) return (<div className="panel pad trade"><h3>지금은 참여할 수 없습니다</h3><p className="sub" style={{ marginTop: 6 }}>선거일 전 6일부터 투표가 끝날 때까지는 선거 관련 질문의 확률을 표시하지 않고 참여도 받지 않습니다. 투표가 끝나면 다시 열립니다.</p></div>);
  const valid = Number.isFinite(pts) && pts >= 10;
  const shares = valid ? sharesFor(stateOf(m, trades), side, pts) : 0;
  const go = async () => { const e = await place(m, side, pts); setMsg(e ? { ok: false, text: e } : { ok: true, text: `'${side === "yes" ? "예" : "아니오"}'에 ${pts}포인트로 예보했습니다.` }); };
  return (
    <div className="panel pad trade">
      <h3>내 예보 남기기</h3>
      <div className="sides" style={{ marginTop: 12 }} role="group" aria-label="예보 방향">
        <button className="y" aria-pressed={side === "yes"} onClick={() => setSide("yes")}>예<span className="num">지금 {pct(p)}%</span></button>
        <button className="n" aria-pressed={side === "no"} onClick={() => setSide("no")}>아니오<span className="num">지금 {100 - pct(p)}%</span></button>
      </div>
      <div className="field"><label htmlFor="pts">쓸 포인트 (10~500)</label>
        <input id="pts" className="input num" type="number" min={10} max={500} step={10} value={Number.isFinite(pts) ? pts : ""} onChange={(e) => setPts(e.target.valueAsNumber)} />
        <div className="quick">{[50, 100, 300, 500].map((n) => <button key={n} onClick={() => setPts(n)}>{n}</button>)}</div>
      </div>
      <div className="sum"><div><span>맞히면 받는 포인트</span><b className="num">{Math.round(shares).toLocaleString()}P</b></div><div><span>틀리면</span><span className="num">0P (쓴 포인트 소멸)</span></div></div>
      {user ? <button className={`btn ${side}`} style={{ width: "100%", marginTop: 14 }} disabled={!valid} onClick={go}>{side === "yes" ? "예" : "아니오"}로 예보하기</button>
        : <Link className="btn ink" style={{ width: "100%", marginTop: 14 }} href="/login">로그인하고 참여하기</Link>}
      {msg && <p className={`msg ${msg.ok ? "ok" : "err"}`} role="status">{msg.text}</p>}
      <p className="sub" style={{ marginTop: 12 }}>{user ? <>보유 <b className="num">{user.points.toLocaleString()}P</b> · </> : null}예보 포인트는 무료로 받는 점수이며 현금·상품으로 바꿀 수 없습니다.</p>
    </div>
  );
}
