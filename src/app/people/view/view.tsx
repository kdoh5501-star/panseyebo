"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getPolitician, rnd } from "@/lib/data";
import { useForecast } from "@/lib/engine";
import { MarketRow } from "@/components/market";

const metrics = ["본회의 출석", "법안 대표발의", "상임위 출석", "표결 참여", "공약 이행"];
export default function View() {
  const id = useSearchParams().get("id") ?? "";
  const p = getPolitician(id);
  const { markets, trades } = useForecast();
  if (!p) return (<main className="wrap"><div className="panel empty">정치인을 찾을 수 없습니다.<br /><Link className="btn small" href="/people">목록으로</Link></div></main>);
  const k = Number(id.slice(1)); const rel = markets.filter((m) => m.related?.includes(id));
  return (
    <main className="wrap">
      <p className="sub"><Link href="/people">정치인</Link> / {p.party.name}</p>
      <div className="panel pad" style={{ marginTop: 10, display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
        <div className="avatar" style={{ width: 72, height: 72, fontSize: 22 }}>{p.name.slice(-3)}</div>
        <div style={{ flex: 1, minWidth: 200 }}><h1>{p.name}</h1><p className="sub"><span className="pdot" style={{ background: p.party.color }} />{p.party.name} · {p.region} · {p.role} · {p.terms}</p></div>
        <div style={{ textAlign: "right" }}><div className="sub">활동 점수</div><div className="num" style={{ fontSize: 40, fontWeight: 900, lineHeight: 1 }}>{p.score.toFixed(1)}</div><div className="sub num">전체 {p.rank}위</div></div>
      </div>
      <div className="cols sec" style={{ marginTop: 20 }}>
        <div className="panel pad"><h2>활동 지표</h2><div className="stack" style={{ marginTop: 14 }}>{metrics.map((mt, i) => { const v = Math.round(45 + rnd(k * 7 + i) * 52); return (<div key={mt} className="gauge"><div><div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 4 }}><span>{mt}</span></div><div className="bar"><i style={{ width: `${v}%`, background: "var(--cloud)" }} /></div></div><div className="v num" style={{ fontSize: 18 }}>{v}<small>점</small></div></div>); })}</div><p className="sub" style={{ marginTop: 14 }}>국회 공개 자료를 하루 한 번 받아 갱신하는 것을 기준으로 설계했습니다. 지금 화면의 값은 예시입니다.</p></div>
        <div className="panel pad"><h2>최근 활동</h2><table className="tbl" style={{ marginTop: 8 }}><tbody>{["법안 대표발의", "본회의 표결 참여", "상임위 질의", "토론회 개최"].map((a, i) => (<tr key={a}><td style={{ paddingLeft: 0 }}>{a} 예시 {i + 1}</td><td className="r sub num" style={{ paddingRight: 0 }}>{i * 3 + 1}일 전</td></tr>))}</tbody></table></div>
      </div>
      <section className="sec"><div className="sec-head"><h2>이 정치인과 관련된 질문</h2></div>{rel.length ? <div className="rows">{rel.map((m) => <MarketRow key={m.id} m={m} trades={trades} />)}</div> : <div className="panel empty">관련된 질문이 아직 없습니다.<br /><Link className="btn small" href="/propose">질문 제안하기</Link></div>}</section>
    </main>
  );
}
