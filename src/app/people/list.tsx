"use client";
import Link from "next/link";
import { useState } from "react";
import { parties, politicians, regions } from "@/lib/data";

export default function List() {
  const [q, setQ] = useState(""); const [party, setParty] = useState(""); const [region, setRegion] = useState(""); const [n, setN] = useState(30);
  const list = politicians.filter((p) => (!q || p.name.includes(q)) && (!party || p.party.id === party) && (!region || p.region === region));
  return (
    <main className="wrap">
      <h1>정치인</h1>
      <p className="lead">의정 활동 지표를 모아 점수로 보여 줍니다. 점수 산식과 출처는 이용 안내에 공개합니다.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, margin: "18px 0" }}>
        <input className="input" placeholder="이름으로 찾기" aria-label="이름으로 찾기" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label="정당" value={party} onChange={(e) => setParty(e.target.value)}><option value="">정당 전체</option>{parties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select className="input" aria-label="지역" value={region} onChange={(e) => setRegion(e.target.value)}><option value="">지역 전체</option>{regions.map((r) => <option key={r}>{r}</option>)}</select>
      </div>
      <div className="panel scroll">
        <table className="tbl">
          <thead><tr><th>순위</th><th>이름</th><th>정당</th><th>지역</th><th>직책</th><th className="r">활동 점수</th><th className="r">지난주 대비</th></tr></thead>
          <tbody>{list.slice(0, n).map((p) => (<tr key={p.id}><td className="num"><b>{p.rank}</b></td><td><Link href={`/people/view?id=${p.id}`}><b>{p.name}</b></Link> <span className="sub">{p.terms}</span></td><td><span className="pdot" style={{ background: p.party.color }} />{p.party.name}</td><td>{p.region}</td><td>{p.role}</td><td className="r num"><b>{p.score.toFixed(1)}</b></td><td className="r num" style={{ color: p.delta > 0 ? "#1c6b46" : p.delta < 0 ? "var(--warn)" : "var(--sub)" }}>{p.delta > 0 ? `▲ ${p.delta}` : p.delta < 0 ? `▼ ${-p.delta}` : "-"}</td></tr>))}</tbody>
        </table>
        {!list.length && <div className="empty">조건에 맞는 정치인이 없습니다. 검색어나 조건을 바꿔 보세요.</div>}
      </div>
      {list.length > n && <div style={{ textAlign: "center", marginTop: 16 }}><button className="btn" onClick={() => setN(n + 30)}>30명 더 보기</button></div>}
    </main>
  );
}
