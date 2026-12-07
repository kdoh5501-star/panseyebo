// 확률 계산: 로그 시장 점수 규칙(LMSR). 참여가 몰리는 쪽의 확률이 올라갑니다.
export const B = 1500; // 유동성 계수. 클수록 한 번의 참여가 확률을 덜 움직입니다.
export type Q = { y: number; n: number };
export const seedQ = (p: number): Q => ({ y: B * Math.log(p / (1 - p)), n: 0 });
export const cost = (q: Q) => B * Math.log(Math.exp(q.y / B) + Math.exp(q.n / B));
export const prob = (q: Q) => 1 / (1 + Math.exp((q.n - q.y) / B));
/** side에 points를 쓰면 받게 되는 몫(맞히면 몫 1개당 1포인트) */
export function sharesFor(q: Q, side: "yes" | "no", points: number) {
  const c = cost(q) + points; const other = side === "yes" ? q.n : q.y; const mine = side === "yes" ? q.y : q.n;
  return B * Math.log(Math.exp(c / B) - Math.exp(other / B)) - mine;
}
export function apply(q: Q, side: "yes" | "no", shares: number): Q { return side === "yes" ? { y: q.y + shares, n: q.n } : { y: q.y, n: q.n + shares }; }
