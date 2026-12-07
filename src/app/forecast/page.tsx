import Link from "next/link";
import { MarketList } from "@/components/market";
export default function Page() {
  return (<main className="wrap"><div className="sec-head"><div><h1>예보</h1><p className="lead">판정 기준과 근거 자료가 정해진 질문에 예 또는 아니오로 참여합니다.</p></div><Link className="btn" href="/propose">질문 제안하기</Link></div><MarketList /></main>);
}
