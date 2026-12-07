import { Leaders } from "@/components/panels";
export default function Page() {
  return (<main className="wrap"><h1>적중 순위</h1><p className="lead">판정이 끝난 예보 가운데 맞힌 비율로 순위를 매깁니다. 판정된 예보가 10건 이상인 예보관만 순위에 오릅니다.</p><div className="sec" style={{ marginTop: 20 }}><Leaders /></div><p className="note" style={{ marginTop: 16 }}><b>순위는 명예입니다.</b> 순위에 따른 현금·상품 보상은 없으며, 등급 표시와 배지만 주어집니다.</p></main>);
}
