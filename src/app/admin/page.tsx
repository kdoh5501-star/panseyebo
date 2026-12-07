"use client";
import Link from "next/link";
import { type Market } from "@/lib/data";
import { dday, pct, probOf, useForecast, type Side } from "@/lib/engine";
import { isLive, rpc, useRows, useStored } from "@/lib/store";

export default function Page() {
  const { user, markets, trades } = useForecast();
  const props = useRows("proposals");
  const [custom, setCustom] = useStored<Market[]>("ps:markets", []);
  const [results, setResults] = useStored<Record<string, Side>>("ps:results", {});
  if (!user) return (<main className="wrap"><div className="panel empty">관리자 화면은 로그인이 필요합니다.<br /><Link className="btn small ink" href="/login">로그인</Link></div></main>);
  if (isLive && !user.isAdmin) return (<main className="wrap"><div className="panel empty">관리자 권한이 없습니다.</div></main>);
  const resolve = (m: Market, side: Side) => rpc("resolve_market", { p_market: m.id, p_result: side }, () => setResults({ ...results, [m.id]: side }));
  const approve = async (r: (typeof props.rows)[number]) => {
    const m: Market = { id: "c" + Date.now(), category: r.category as Market["category"], title: String(r.title), desc: "", rule: String(r.rule), source: String(r.source), closes: String(r.closes), seed: 0.5, volume: 0, people: 0 };
    await rpc("approve_proposal", { p_id: r.id }, () => setCustom([m, ...custom]));
    await props.update(r.id as string, { status: "등록됨" });
  };
  const pending = props.rows.filter((r) => r.status === "검토 중");
  const open = markets.filter((m) => !m.result);
  return (
    <main className="wrap">
      <h1>관리자</h1>
      {!isLive && <p className="note" style={{ marginTop: 12 }}><b>시연 모드입니다.</b> 누구나 이 화면을 열 수 있고, 처리 결과는 이 브라우저에만 저장됩니다. 실서버에서는 관리자 계정만 접근합니다.</p>}
      <section className="sec"><div className="sec-head"><h2>제안된 질문 검토</h2><span className="sub">{pending.length}건 대기</span></div>
        {pending.length ? (<div className="panel scroll"><table className="tbl"><thead><tr><th>질문</th><th>판정 기준 / 근거</th><th>마감</th><th className="r">처리</th></tr></thead><tbody>{pending.map((r) => (<tr key={String(r.id)}><td><span className="tag">{r.category}</span> <b>{r.title}</b><div className="sub">{r.nick}</div></td><td>{r.rule}<div className="sub">{r.source}</div></td><td className="num">{r.closes}</td><td className="r" style={{ whiteSpace: "nowrap" }}><button className="btn small ink" onClick={() => approve(r)}>등록</button> <button className="btn small" onClick={() => props.update(r.id as string, { status: "반려" })}>반려</button></td></tr>))}</tbody></table></div>) : <div className="panel empty">검토할 제안이 없습니다.</div>}
      </section>
      <section className="sec"><div className="sec-head"><h2>결과 판정</h2><span className="sub">판정하면 참여자 포인트가 바로 정산됩니다</span></div>
        <div className="panel scroll"><table className="tbl"><thead><tr><th>질문</th><th>마감</th><th className="r">현재 확률</th><th className="r">판정</th></tr></thead><tbody>{open.map((m) => (<tr key={m.id}><td><b>{m.title}</b><div className="sub">근거: {m.source}</div></td><td className="num">{dday(m.closes) < 0 ? "마감됨" : `${dday(m.closes)}일 남음`}</td><td className="r num">{pct(probOf(m, trades))}%</td><td className="r" style={{ whiteSpace: "nowrap" }}><button className="btn small yes" onClick={() => resolve(m, "yes")}>예</button> <button className="btn small no" onClick={() => resolve(m, "no")}>아니오</button></td></tr>))}</tbody></table></div>
      </section>
    </main>
  );
}
