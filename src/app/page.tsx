import Link from "next/link";
import { Board, MarketList } from "@/components/market";
import { Leaders, Resolved } from "@/components/panels";

export default function Home() {
  return (
    <main className="wrap">
      <Board />
      <section className="sec">
        <div className="sec-head"><h2>진행 중인 질문</h2><Link href="/forecast">전체 보기</Link></div>
        <MarketList limit={6} />
      </section>
      <section className="sec cols">
        <div><div className="sec-head"><h2>이번 달 적중 순위</h2><Link href="/ranking">전체 순위</Link></div><Leaders limit={5} /></div>
        <div><div className="sec-head"><h2>최근 판정 결과</h2><Link href="/forecast">지난 질문</Link></div><Resolved /></div>
      </section>
      <section className="sec">
        <div className="sec-head"><h2>참여 방법</h2><Link href="/guide">이용 안내</Link></div>
        <ol className="steps">
          <li><b>가입하면 1,000포인트</b><p>예보 포인트는 무료로만 받습니다. 매일 출석하면 100포인트가 더해집니다.</p></li>
          <li><b>질문을 고릅니다</b><p>판정 기준과 근거 자료가 미리 정해진 질문만 올라옵니다.</p></li>
          <li><b>예 또는 아니오로 예보</b><p>참여가 몰리는 쪽 확률이 올라갑니다. 남들과 다르게 보고 맞히면 더 많이 받습니다.</p></li>
          <li><b>결과가 나오면 정산</b><p>맞힌 만큼 포인트와 적중률이 쌓여 순위에 반영됩니다.</p></li>
        </ol>
      </section>
    </main>
  );
}
