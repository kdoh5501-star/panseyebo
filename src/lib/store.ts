"use client";
// 데이터 계층. .env.local에 수퍼베이스 키가 있으면 수퍼베이스를, 없으면 브라우저 저장소(데모 모드)를 씁니다.
import { useCallback, useEffect, useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;
export const isLive = !!supabase;

export type Row = Record<string, string | number | boolean | null | undefined>;

function read<T>(k: string, fallback: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } }
function write<T>(k: string, value: T) { try { localStorage.setItem(k, JSON.stringify(value)); window.dispatchEvent(new Event("store:" + k)); } catch { /* 저장소를 쓸 수 없는 환경 */ } }

/** 기기별 편의 기록(최근 본 정치인, 택시 일지 등)에만 쓰는 로컬 저장 */
export function useStored<T>(k: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  useEffect(() => {
    const sync = () => setValue(read(k, fallback));
    sync();
    window.addEventListener("store:" + k, sync);
    return () => window.removeEventListener("store:" + k, sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  const set = useCallback((next: T | ((prev: T) => T)) => {
    const prev = read(k, fallback);
    write(k, typeof next === "function" ? (next as (p: T) => T)(prev) : next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  return [value, set] as const;
}

/* ───────── 세션 ───────── */
export type User = { id: string; nick: string; points: number; grade: string; code: string; isAdmin: boolean };
const SESSION_EVT = "session:changed";
const ping = () => window.dispatchEvent(new Event(SESSION_EVT));

async function loadProfile(): Promise<User | null> {
  if (!supabase) return read<User | null>("ps:user", null);
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: p } = await supabase.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
  return { id: data.user.id, nick: p?.nick ?? data.user.email?.split("@")[0] ?? "회원", points: p?.points ?? 0, grade: p?.grade ?? "새내기 예보관", code: p?.ref_code ?? "", isAdmin: !!p?.is_admin };
}

export function useSession() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const sync = () => loadProfile().then((u) => { if (alive) { setUser(u); setReady(true); } });
    sync();
    window.addEventListener(SESSION_EVT, sync);
    const sub = supabase?.auth.onAuthStateChange(() => sync());
    return () => { alive = false; window.removeEventListener(SESSION_EVT, sync); sub?.data.subscription.unsubscribe(); };
  }, []);
  return {
    user, ready,
    /** 반환값: 오류 메시지 또는 null */
    login: async (id: string, password = ""): Promise<string | null> => {
      if (!supabase) { write<User>("ps:user", { id: "local", nick: id || "회원", points: 1000, grade: "새내기 예보관", code: String(10000 + Math.floor(Math.random() * 89999)), isAdmin: true }); ping(); return null; }
      const { error } = await supabase.auth.signInWithPassword({ email: id, password }); ping(); return error ? "이메일 또는 비밀번호를 확인해 주세요." : null;
    },
    signup: async (email: string, password: string, nick: string, refCode = ""): Promise<string | null> => {
      if (!supabase) { write<User>("ps:user", { id: "local", nick: nick || email, points: 1000, grade: "새내기 예보관", code: String(10000 + Math.floor(Math.random() * 89999)), isAdmin: true }); ping(); return null; }
      const { error } = await supabase.auth.signUp({ email, password, options: { data: { nick, ref_code_used: refCode } } }); ping(); return error ? error.message : null;
    },
    oauth: async (provider: "google" | "kakao"): Promise<string | null> => {
      if (!supabase) { write<User>("ps:user", { id: "local", nick: provider === "google" ? "구글회원" : "카카오회원", points: 1000, grade: "새내기 예보관", code: "10000", isAdmin: true }); ping(); return null; }
      const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } }); return error ? error.message : null;
    },
    logout: async () => { if (supabase) await supabase.auth.signOut(); else write("ps:user", null); ping(); },
    rename: async (nick: string) => { if (supabase && user) await supabase.from("profiles").update({ nick }).eq("id", user.id); else if (user) write("ps:user", { ...user, nick }); ping(); },
    /** 데모 모드 전용. 실서버에서는 DB 트리거가 포인트를 지급·차감합니다. */
    addPointsLocal: (n: number) => { if (!supabase && user) { write("ps:user", { ...user, points: user.points + n }); } ping(); },
    refresh: ping,
  };
}

/* ───────── 테이블 행 ───────── */
type Query = { eq?: Record<string, string | number>; mine?: boolean; since?: string; asc?: boolean };
const localKey = (t: string) => "psdb:" + t;

export function useRows(table: string, q: Query = {}) {
  const [rows, setRows] = useState<Row[]>([]);
  const dep = JSON.stringify(q);
  const load = useCallback(async () => {
    const query: Query = JSON.parse(dep);
    if (!supabase) {
      let all = read<Row[]>(localKey(table), []);
      for (const [k, v] of Object.entries(query.eq ?? {})) all = all.filter((r) => r[k] === v);
      if (query.since) all = all.filter((r) => String(r.created_at) >= query.since!);
      setRows(query.asc ? [...all].reverse() : all); return;
    }
    let s = supabase.from(table).select("*");
    for (const [k, v] of Object.entries(query.eq ?? {})) s = s.eq(k, v);
    if (query.since) s = s.gte("created_at", query.since);
    if (query.mine) { const { data } = await supabase.auth.getUser(); if (!data.user) { setRows([]); return; } s = s.eq("user_id", data.user.id); }
    const { data } = await s.order("created_at", { ascending: !!query.asc }).limit(200);
    setRows((data as Row[]) ?? []);
  }, [table, dep]);
  useEffect(() => { load(); const h = () => load(); window.addEventListener("rows:" + table, h); return () => window.removeEventListener("rows:" + table, h); }, [load, table]);

  const insert = useCallback(async (row: Row): Promise<string | null> => {
    if (!supabase) { const u = read<User | null>("ps:user", null); write(localKey(table), [{ id: "l" + Date.now(), created_at: new Date().toISOString(), user_id: "local", nick: u?.nick ?? "익명", ...row }, ...read<Row[]>(localKey(table), [])]); }
    else { const { error } = await supabase.from(table).insert(row); if (error) return error.message; }
    window.dispatchEvent(new Event("rows:" + table)); ping(); return null;
  }, [table]);
  const remove = useCallback(async (match: Record<string, string | number>) => {
    if (!supabase) write(localKey(table), read<Row[]>(localKey(table), []).filter((r) => !Object.entries(match).every(([k, v]) => r[k] === v)));
    else { let s = supabase.from(table).delete(); for (const [k, v] of Object.entries(match)) s = s.eq(k, v); const { data } = await supabase.auth.getUser(); if (data.user) s = s.eq("user_id", data.user.id); await s; }
    window.dispatchEvent(new Event("rows:" + table));
  }, [table]);
  const update = useCallback(async (id: string | number, patch: Row) => {
    if (!supabase) write(localKey(table), read<Row[]>(localKey(table), []).map((r) => (r.id === id ? { ...r, ...patch } : r)));
    else await supabase.from(table).update(patch).eq("id", id);
    window.dispatchEvent(new Event("rows:" + table)); ping();
  }, [table]);
  return { rows, insert, remove, update, reload: load };
}

/** 서버 함수(RPC) 호출. 데모 모드에서는 fallback을 실행합니다. */
export async function rpc(name: string, args: Record<string, unknown>, fallback: () => void): Promise<string | null> {
  if (!supabase) { fallback(); ping(); return null; }
  const { error } = await supabase.rpc(name, args); ping(); return error ? error.message : null;
}
export const day = (v: unknown) => new Date(String(v)).toLocaleDateString("ko-KR");
