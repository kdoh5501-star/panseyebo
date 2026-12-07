"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { isLive, useSession } from "@/lib/store";

export default function Page() {
  const s = useSession(); const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in"); const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [nick, setNick] = useState(""); const [err, setErr] = useState("");
  const done = (e: string | null) => { if (e) setErr(e); else router.push("/"); };
  return (
    <main className="wrap"><div className="panel pad" style={{ maxWidth: 420, margin: "20px auto" }}>
      <h1>{mode === "in" ? "로그인" : "회원가입"}</h1>
      <p className="sub" style={{ marginTop: 4 }}>가입하면 예보 포인트 1,000P를 무료로 받습니다.</p>
      {!isLive && <p className="note" style={{ marginTop: 14 }}><b>시연 모드입니다.</b> 아무 이름이나 넣으면 이 브라우저에만 저장되는 계정으로 들어갑니다. 비밀번호는 필요 없습니다.</p>}
      <form onSubmit={async (e) => { e.preventDefault(); setErr(""); done(mode === "in" ? await s.login(email, pw) : await s.signup(email, pw, nick)); }}>
        <div className="field"><label htmlFor="e">{isLive ? "이메일" : "이름(별명)"}</label><input id="e" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        {isLive && <div className="field"><label htmlFor="p">비밀번호</label><input id="p" type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} required /></div>}
        {isLive && mode === "up" && <div className="field"><label htmlFor="n">별명</label><input id="n" className="input" value={nick} onChange={(e) => setNick(e.target.value)} /></div>}
        <button className="btn ink" style={{ width: "100%", marginTop: 16 }}>{mode === "in" ? "로그인" : "가입하기"}</button>
      </form>
      <div style={{ display: "grid", gap: 8, marginTop: 10 }}><button className="btn" onClick={async () => done(await s.oauth("kakao"))}>카카오로 계속하기</button><button className="btn" onClick={async () => done(await s.oauth("google"))}>구글로 계속하기</button></div>
      {err && <p className="msg err" role="alert">{err}</p>}
      <p className="sub" style={{ marginTop: 14 }}>{mode === "in" ? "처음이신가요? " : "이미 계정이 있나요? "}<button style={{ border: 0, background: "none", padding: 0, textDecoration: "underline", fontWeight: 700 }} onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "회원가입" : "로그인"}</button></p>
    </div></main>
  );
}
