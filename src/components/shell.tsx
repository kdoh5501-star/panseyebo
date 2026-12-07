"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { nav, site } from "@/lib/site";
import { useForecast } from "@/lib/engine";
import { isLive } from "@/lib/store";
import { Mark } from "./weather";

const on = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

export function Header() {
  const path = usePathname();
  const { user, ready } = useForecast();
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="brand"><Mark />{site.name}</Link>
        <nav className="nav" aria-label="주 메뉴">{nav.map((n) => <Link key={n.href} href={n.href} aria-current={on(path, n.href) ? "page" : undefined}>{n.label}</Link>)}</nav>
        <div className="me">
          {!ready ? null : user ? (<><Link href="/my" className="wallet num" title="예보 포인트"><i />{user.points.toLocaleString()}P</Link><Link href="/my" className="sub">{user.nick}</Link></>) : (<Link href="/login" className="btn small ink">로그인</Link>)}
        </div>
      </div>
      <Settler />
    </header>
  );
}

/** 데모 모드 정산: 판정이 끝난 질문의 내 참여 내역을 한 번만 정산합니다. (실서버는 resolve_market 함수가 처리) */
function Settler() {
  const { user, markets, myTrades, updateTrade, addPointsLocal } = useForecast();
  const busy = useRef(false);
  useEffect(() => {
    if (isLive || !user || busy.current) return;
    const due = myTrades.filter((t) => !t.settled && markets.find((m) => m.id === t.market)?.result);
    if (!due.length) return;
    busy.current = true;
    (async () => {
      let total = 0;
      for (const t of due) { const win = markets.find((m) => m.id === t.market)!.result === t.side; const pay = win ? Math.round(Number(t.shares)) : 0; total += pay; await updateTrade(t.id as string, { settled: true, payout: pay }); }
      if (total) addPointsLocal(total);
      busy.current = false;
    })();
  }, [user, markets, myTrades, updateTrade, addPointsLocal]);
  return null;
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <nav aria-label="바닥 메뉴"><Link href="/guide">이용 안내</Link><Link href="/guide#rules">포인트 규칙</Link><Link href="/propose">질문 제안</Link><Link href="/admin">관리자</Link></nav>
        <p>예보 포인트는 무료로만 지급되며 충전·환전·양도할 수 없고, 현금이나 상품으로 바꿀 수 없습니다.</p>
        <p>화면의 정치인·정당·수치는 모두 시연용 가상 데이터입니다. {site.company}</p>
      </div>
    </footer>
  );
}

const tabs = [
  { href: "/", label: "홈", d: "M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z" },
  { href: "/forecast", label: "예보", d: "M7 18a5 5 0 0 1 .6-9.96A6.5 6.5 0 0 1 20 10.5 4 4 0 0 1 19 18Z" },
  { href: "/people", label: "정치인", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0Z" },
  { href: "/ranking", label: "순위", d: "M5 21V10h4v11ZM10 21V3h4v18ZM15 21v-7h4v7Z" },
  { href: "/my", label: "내 예보", d: "M5 3h14v18l-7-4-7 4Z" },
];
export function TabBar() {
  const path = usePathname();
  return (<nav className="tabbar" aria-label="하단 메뉴">{tabs.map((t) => (<Link key={t.href} href={t.href} aria-current={on(path, t.href) ? "page" : undefined}><svg viewBox="0 0 24 24"><path d={t.d} /></svg>{t.label}</Link>))}</nav>);
}
