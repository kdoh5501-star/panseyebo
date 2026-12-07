"use client";
import Link from "next/link";
import { useState } from "react";
import { categories } from "@/lib/data";
import { useRows, useSession } from "@/lib/store";

export default function Page() {
  const { user } = useSession(); const { rows, insert } = useRows("proposals", { mine: true });
  const [f, setF] = useState({ category: "국회", title: "", rule: "", source: "", closes: "" }); const [msg, setMsg] = useState("");
  const set = (k: string, v: string) => setF({ ...f, [k]: v });
  return (
    <main className="wrap"><div style={{ maxWidth: 680 }}>
      <h1>질문 제안</h1>
      <p className="lead">예 또는 아니오로 답할 수 있고, 공개 자료로 결과를 확인할 수 있는 질문을 보내 주세요. 운영진이 검토한 뒤 올립니다.</p>
      {!user ? <div className="panel empty" style={{ marginTop: 18 }}>질문을 제안하려면 로그인이 필요합니다.<br /><Link className="btn small ink" href="/login">로그인</Link></div> : (
        <form className="panel pad" style={{ marginTop: 18 }} onSubmit={async (e) => { e.preventDefault(); if (!f.title.trim() || !f.rule.trim() || !f.source.trim() || !f.closes) { setMsg("질문, 판정 기준, 근거 자료, 마감일을 모두 적어 주세요."); return; } await insert({ ...f, status: "검토 중" }); setF({ category: "국회", title: "", rule: "", source: "", closes: "" }); setMsg("제안을 보냈습니다. 검토 결과는 아래 목록에서 확인할 수 있습니다."); }}>
          <div className="field" style={{ marginTop: 0 }}><label htmlFor="c">분야</label><select id="c" className="input" value={f.category} onChange={(e) => set("category", e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="field"><label htmlFor="t">질문</label><input id="t" className="input" value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="예: ○○법 개정안이 이번 회기에 본회의를 통과할까?" /></div>
          <div className="field"><label htmlFor="r">판정 기준</label><textarea id="r" className="input" value={f.rule} onChange={(e) => set("rule", e.target.value)} placeholder="어떤 경우에 '예'로 판정하는지 적어 주세요." /></div>
          <div className="field"><label htmlFor="s">근거 자료</label><input id="s" className="input" value={f.source} onChange={(e) => set("source", e.target.value)} placeholder="예: 국회 의안정보시스템" /></div>
          <div className="field"><label htmlFor="d">참여 마감일</label><input id="d" type="date" className="input" value={f.closes} onChange={(e) => set("closes", e.target.value)} /></div>
          <button className="btn ink" style={{ marginTop: 16 }}>제안 보내기</button>
          {msg && <p className="msg" role="status">{msg}</p>}
        </form>)}
      {user && rows.length > 0 && (<div className="panel scroll" style={{ marginTop: 18 }}><table className="tbl"><thead><tr><th>내가 제안한 질문</th><th className="r">상태</th></tr></thead><tbody>{rows.map((r) => <tr key={String(r.id)}><td>{r.title}</td><td className="r"><span className="tag">{r.status}</span></td></tr>)}</tbody></table></div>)}
    </div></main>
  );
}
