"use client";
import Link from "next/link";
import { today, useForecast } from "@/lib/engine";
import { day, isLive, rpc, useStored } from "@/lib/store";
import { href } from "@/components/market";
import { myStats } from "@/components/panels";

export default function Page() {
  const { user, ready, markets, myTrades, logout, addPointsLocal } = useForecast();
  const [last, setLast] = useStored("ps:attend", "");
  if (!ready) return <main className="wrap" />;
  if (!user) return (<main className="wrap"><div className="panel empty">내 예보를 보려면 로그인이 필요합니다.<br /><Link className="btn small ink" href="/login">로그인</Link></div></main>);
  const s = myStats(myTrades); const attended = !isLive && last === today();
  const grade = s.done >= 30 && (s.rate ?? 0) >= 65 ? "수석 예보관" : s.done >= 10 ? "예보관" : "새내기 예보관";
  return (
    <main className="wrap">
      <div className="sec-head"><div><h1>{user.nick}</h1><p className="sub">{grade}</p></div><button className="btn small" onClick={logout}>로그아웃</button></div>
      <div className="stat">
        <div><b className="num">{user.points.toLocaleString()}P</b><span>예보 포인트</span></div>
        <div><b className="num">{s.rate === null ? "-" : `${s.rate}%`}</b><span>적중률</span></div>
        <div><b className="num">{s.count}</b><span>참여한 예보</span></div>
        <div><b className="num">{s.hit}</b><span>맞힌 예보</span></div>
      </div>
      <div className="panel pad" style={{ marginTop: 14, display: "flex", gap: 14, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
        <div><b>출석 포인트</b><p className="sub">하루 한 번 100포인트를 받습니다. 포인트는 충전하거나 환전할 수 없습니다.</p></div>
        <button className="btn yes" disabled={attended} onClick={() => rpc("attend", {}, () => { addPointsLocal(100); setLast(today()); })}>{attended ? "오늘 출석 완료" : "출석하고 100P 받기"}</button>
      </div>
      <section className="sec"><div className="sec-head"><h2>내 예보</h2></div>
        {myTrades.length ? (<div className="panel scroll"><table className="tbl"><thead><tr><th>질문</th><th>예보</th><th className="r">쓴 포인트</th><th className="r">맞히면</th><th className="r">결과</th></tr></thead><tbody>{myTrades.map((t) => { const m = markets.find((x) => x.id === t.market); return (<tr key={String(t.id)}><td>{m ? <Link href={href(m)}><b>{m.title}</b></Link> : "삭제된 질문"}<div className="sub">{day(t.created_at)}</div></td><td><span className={`tag ${t.side === "yes" ? "sun" : ""}`}>{t.side === "yes" ? "예" : "아니오"}</span></td><td className="r num">{Number(t.points).toLocaleString()}P</td><td className="r num">{Math.round(Number(t.shares)).toLocaleString()}P</td><td className="r">{t.settled ? (Number(t.payout) > 0 ? <b style={{ color: "#1c6b46" }}>적중 +{Number(t.payout).toLocaleString()}P</b> : "빗나감") : "판정 전"}</td></tr>); })}</tbody></table></div>)
          : <div className="panel empty">아직 남긴 예보가 없습니다.<br /><Link className="btn small ink" href="/forecast">질문 보러 가기</Link></div>}
      </section>
    </main>
  );
}
