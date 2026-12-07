"use client";
import Link from "next/link";
import { useState } from "react";
import { posts } from "@/lib/data";
import { day, useRows, useSession } from "@/lib/store";

export default function Page() {
  const { user } = useSession(); const { rows, insert } = useRows("posts");
  const [title, setTitle] = useState(""); const [body, setBody] = useState(""); const [open, setOpen] = useState(false);
  const all = [...rows.map((r) => ({ id: String(r.id), title: String(r.title), nick: String(r.nick ?? "회원"), date: day(r.created_at), views: 0 })), ...posts.map((p) => ({ ...p, date: day(p.date) }))];
  return (
    <main className="wrap">
      <div className="sec-head"><div><h1>토론</h1><p className="lead">예보의 근거와 반론을 나누는 게시판입니다.</p></div>{user ? <button className="btn ink" onClick={() => setOpen(!open)}>글쓰기</button> : <Link className="btn" href="/login">로그인하고 글쓰기</Link>}</div>
      {open && (<form className="panel pad stack" style={{ marginBottom: 16 }} onSubmit={async (e) => { e.preventDefault(); if (!title.trim() || !body.trim()) return; await insert({ title: title.trim(), body: body.trim() }); setTitle(""); setBody(""); setOpen(false); }}><input className="input" placeholder="제목" aria-label="제목" value={title} onChange={(e) => setTitle(e.target.value)} /><textarea className="input" placeholder="내용" aria-label="내용" value={body} onChange={(e) => setBody(e.target.value)} /><div><button className="btn ink">등록</button></div></form>)}
      <div className="panel scroll"><table className="tbl"><thead><tr><th>제목</th><th>글쓴이</th><th>날짜</th><th className="r">조회</th></tr></thead><tbody>{all.map((p) => (<tr key={p.id}><td><b>{p.title}</b></td><td>{p.nick}</td><td className="num">{p.date}</td><td className="r num">{p.views}</td></tr>))}</tbody></table></div>
    </main>
  );
}
