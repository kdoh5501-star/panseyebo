"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { getPolitician } from "@/lib/data";
import { isBlackout, pct, probOf, useForecast } from "@/lib/engine";
import { day, useRows } from "@/lib/store";
import { due, Spark, TradeBox } from "@/components/market";
import { Weather, weatherOf } from "@/components/weather";

export default function View() {
  const id = useSearchParams().get("id") ?? "";
  const { markets, trades, myTrades, user } = useForecast();
  const m = markets.find((x) => x.id === id);
  const notes = useRows("notes", { eq: { market: id } });
  const [text, setText] = useState("");
  if (!m) return (<main className="wrap"><div className="panel empty">질문을 찾을 수 없습니다.<br /><Link className="btn small" href="/forecast">예보 목록으로</Link></div></main>);
  const p = probOf(m, trades); const hide = isBlackout(m);
  const mine = myTrades.filter((t) => t.market === m.id);
  const people = m.people + new Set(trades.filter((t) => t.market === m.id).map((t) => t.user_id)).size;
  const vol = m.volume + trades.filter((t) => t.market === m.id).reduce((s, t) => s + Number(t.points), 0);
  return (
    <main className="wrap">
      <p className="sub"><Link href="/forecast">예보</Link> / {m.category}</p>
      <div className="split" style={{ marginTop: 10 }}>
        <div className="stack">
          <div className="panel pad">
            <div className="m" style={{ display: "flex", gap: 8, alignItems: "center" }}><span className="tag">{m.category}</span><span className="sub">{due(m)}</span></div>
            <h1 style={{ marginTop: 8 }}>{m.title}</h1>
            {m.desc && <p className="lead">{m.desc}</p>}
            {m.result ? (<div className="reading-lg"><Weather p={m.result === "yes" ? 1 : 0} size={64} /><div><div className="sub">판정 결과</div><div className="big" style={{ fontSize: 44 }}>{m.result === "yes" ? "예" : "아니오"}</div></div></div>)
              : hide ? (<div className="note" style={{ marginTop: 18 }}><b>확률 표시를 잠시 멈췄습니다.</b> 선거일 전 6일부터 투표가 끝날 때까지는 선거 결과를 미루어 볼 수 있는 수치를 공개하지 않습니다.</div>)
              : (<><div className="reading-lg"><Weather p={p} size={64} /><div className="big num">{pct(p)}<small>%</small></div><div><b>{weatherOf(p)}</b><div className="sub">참여자들이 본 &lsquo;예&rsquo; 가능성</div></div></div><Spark m={m} p={p} /></>)}
            <div className="stat" style={{ marginTop: 16, gridTemplateColumns: "repeat(3, 1fr)" }}>
              <div><b className="num">{people.toLocaleString()}</b><span>참여자</span></div>
              <div><b className="num">{vol.toLocaleString()}</b><span>누적 참여 포인트</span></div>
              <div><b className="num">{m.closes.slice(5).replace("-", ".")}</b><span>참여 마감일</span></div>
            </div>
          </div>
          <div className="panel pad">
            <h2>판정 기준</h2>
            <dl className="kv" style={{ marginTop: 12 }}><dt>기준</dt><dd>{m.rule}</dd><dt>근거 자료</dt><dd>{m.source}</dd><dt>정산</dt><dd>맞힌 쪽은 가진 몫 1개당 1포인트를 받고, 틀린 쪽은 쓴 포인트가 소멸합니다.</dd></dl>
          </div>
          {m.related?.length ? (<div className="panel pad"><h2>관련 정치인</h2><div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>{m.related.map((pid) => { const x = getPolitician(pid); return x ? (<Link key={pid} className="chip" href={`/people/view?id=${pid}`}><span className="pdot" style={{ background: x.party.color }} />{x.name}</Link>) : null; })}</div></div>) : null}
          {mine.length > 0 && (<div className="panel scroll"><table className="tbl"><thead><tr><th>내 예보</th><th className="r">쓴 포인트</th><th className="r">맞히면</th><th className="r">상태</th></tr></thead><tbody>{mine.map((t) => (<tr key={String(t.id)}><td><span className={`tag ${t.side === "yes" ? "sun" : ""}`}>{t.side === "yes" ? "예" : "아니오"}</span> <span className="sub">{day(t.created_at)}</span></td><td className="r num">{Number(t.points).toLocaleString()}P</td><td className="r num">{Math.round(Number(t.shares)).toLocaleString()}P</td><td className="r">{t.settled ? (Number(t.payout) > 0 ? "적중" : "빗나감") : "판정 전"}</td></tr>))}</tbody></table></div>)}
          <div className="panel pad">
            <h2>예보 근거 나누기</h2>
            {user ? (<form style={{ marginTop: 12 }} onSubmit={async (e) => { e.preventDefault(); if (!text.trim()) return; await notes.insert({ market: id, body: text.trim() }); setText(""); }}><textarea className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="왜 그렇게 보는지 근거를 적어 주세요. 특정인 비방이나 확인되지 않은 사실은 삭제될 수 있습니다." aria-label="근거 쓰기" /><button className="btn ink small" style={{ marginTop: 8 }}>근거 등록</button></form>) : <p className="sub" style={{ marginTop: 8 }}><Link href="/login"><u>로그인</u></Link>하면 근거를 남길 수 있습니다.</p>}
            <div className="stack" style={{ marginTop: 16 }}>{notes.rows.length ? notes.rows.map((n) => (<div key={String(n.id)}><b>{n.nick ?? "회원"}</b> <span className="sub">{day(n.created_at)}</span><p>{n.body}</p></div>)) : <p className="sub">아직 등록된 근거가 없습니다. 첫 근거를 남겨 보세요.</p>}</div>
          </div>
        </div>
        <TradeBox m={m} />
      </div>
    </main>
  );
}
