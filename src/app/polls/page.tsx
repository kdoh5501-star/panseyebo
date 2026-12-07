import { parties, partyPolls, surveys } from "@/lib/data";
export default function Page() {
  return (
    <main className="wrap">
      <h1>여론조사</h1>
      <p className="lead">중앙선거여론조사심의위원회에 등록된 조사만 모아 보여 줍니다. 선거일 전 6일 동안은 선거 관련 조사 결과를 새로 싣지 않습니다.</p>
      <section className="sec"><div className="sec-head"><h2>정당 지지도</h2><span className="sub">최근 4주 평균 (예시)</span></div>
        <div className="panel pad"><div className="hbar">{parties.map((p, i) => <span key={p.id} style={{ width: `${partyPolls[i]}%`, background: p.color }}>{partyPolls[i]}%</span>)}</div><div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 12, fontSize: 14 }}>{parties.map((p, i) => <span key={p.id}><span className="pdot" style={{ background: p.color }} />{i === 3 ? "없음·모름" : p.name}</span>)}</div></div>
      </section>
      <section className="sec"><div className="sec-head"><h2>국정 평가</h2></div>
        <div className="panel scroll"><table className="tbl"><thead><tr><th>조사기관</th><th>조사 시기</th><th style={{ width: "45%" }}>긍정 / 부정 / 유보</th><th className="r">긍정</th><th className="r">부정</th></tr></thead><tbody>{surveys.map((s) => (<tr key={s.org}><td><b>{s.org}</b></td><td>{s.date}</td><td><div className="hbar" style={{ height: 14 }}><span style={{ width: `${s.pos}%`, background: "var(--sun)" }} /><span style={{ width: `${s.neg}%`, background: "var(--cloud)" }} /><span style={{ width: `${s.hold}%`, background: "var(--line)" }} /></div></td><td className="r num"><b>{s.pos}%</b></td><td className="r num">{s.neg}%</td></tr>))}</tbody></table></div>
        <p className="sub" style={{ marginTop: 10 }}>조사별 표본, 방법, 오차 범위는 원자료 링크와 함께 표시하도록 설계했습니다.</p>
      </section>
    </main>
  );
}
