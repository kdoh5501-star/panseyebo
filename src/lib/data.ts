// 전부 자리표시용 가상 데이터입니다. 실제 서비스에서는 API/DB로 교체하세요.
export function rnd(seed: number) { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }

/* ───────── 정당·정치인 (가상) ───────── */
export type Party = { id: string; name: string; short: string; color: string };
export const parties: Party[] = [
  { id: "a", name: "가람당", short: "가", color: "#3B6FB5" },
  { id: "b", name: "나래당", short: "나", color: "#C24A4A" },
  { id: "c", name: "다온당", short: "다", color: "#2F8F6B" },
  { id: "x", name: "무소속", short: "무", color: "#6B7280" },
];
export const regions = ["서울","부산","대구","인천","광주","대전","울산","세종","경기","강원","충북","충남","전북","전남","경북","경남","제주"];
export type Politician = { id: string; name: string; party: Party; region: string; role: string; terms: string; score: number; rank: number; delta: number };
const roles = ["국회의원","국회의원","국회의원","광역단체장","기초단체장","정부 인사"];
export const politicians: Politician[] = (() => {
  const list: Politician[] = Array.from({ length: 120 }, (_, i) => {
    const n = i + 1; const r = rnd(n);
    return { id: `p${String(n).padStart(3, "0")}`, name: `정치인 ${String(n).padStart(3, "0")}`, party: parties[r < 0.44 ? 0 : r < 0.84 ? 1 : r < 0.93 ? 2 : 3], region: regions[Math.floor(rnd(n + 11) * regions.length)], role: roles[Math.floor(rnd(n + 4) * roles.length)], terms: ["초선","재선","3선","4선"][Math.floor(rnd(n + 2) * 4)], score: Math.round((40 + rnd(n + 1) * 55) * 10) / 10, rank: 0, delta: Math.round((rnd(n + 9) - 0.45) * 60) };
  });
  list.sort((a, b) => b.score - a.score).forEach((p, i) => (p.rank = i + 1));
  return list;
})();
export const getPolitician = (id: string) => politicians.find((p) => p.id === id);

/* ───────── 예보 질문 (가상) ───────── */
export type Category = "국회" | "정부" | "정당" | "선거" | "정책" | "외교";
export const categories: Category[] = ["국회", "정부", "정당", "선거", "정책", "외교"];
export type Market = {
  id: string; category: Category; title: string; desc: string; rule: string; source: string;
  closes: string;            // 참여 마감일 (YYYY-MM-DD)
  seed: number;              // 시작 확률(0~1)
  volume: number;            // 누적 참여 포인트(예시)
  people: number;            // 참여자 수(예시)
  related?: string[];        // 관련 정치인 id
  result?: "yes" | "no";     // 판정 결과
  electionDate?: string;     // 선거 관련 질문이면 선거일 — 직전 6일간 표시 제한
};
const d = (offset: number) => { const t = new Date(); t.setDate(t.getDate() + offset); return t.toISOString().slice(0, 10); };
export const markets: Market[] = [
  { id: "m01", category: "국회", title: "주거안정 특별법 개정안이 이번 회기 안에 본회의를 통과할까?", desc: "상임위를 통과해 법제사법위원회 심사를 기다리는 법안입니다.", rule: "회기 종료일까지 본회의에서 가결되면 '예', 그렇지 않으면 '아니오'로 판정합니다.", source: "국회 의안정보시스템 본회의 표결 결과", closes: d(18), seed: 0.63, volume: 48200, people: 412, related: ["p003", "p017"] },
  { id: "m02", category: "정당", title: "다음 달 첫 주 정례 조사에서 가람당 지지도가 40%를 넘을까?", desc: "최근 4주 평균은 38% 안팎입니다.", rule: "기준 조사기관이 다음 달 첫 주에 발표한 정당 지지도에서 가람당이 40.0% 이상이면 '예'입니다.", source: "중앙선거여론조사심의위원회 등록 조사", closes: d(9), seed: 0.41, volume: 31750, people: 288 },
  { id: "m03", category: "정부", title: "연내에 장관급 인사가 2명 이상 교체될까?", desc: "개각설이 반복해서 보도되고 있습니다.", rule: "12월 31일까지 장관급 2명 이상의 교체가 공식 발표되면 '예'입니다.", source: "대통령실 공식 발표", closes: d(24), seed: 0.28, volume: 22100, people: 196, related: ["p008"] },
  { id: "m04", category: "정책", title: "내년도 예산안이 법정 처리 시한 안에 통과할까?", desc: "쟁점 예산을 두고 협상이 이어지고 있습니다.", rule: "법정 시한 당일 자정까지 본회의에서 의결되면 '예'입니다.", source: "국회 본회의 회의록", closes: d(5), seed: 0.19, volume: 57300, people: 530 },
  { id: "m05", category: "외교", title: "올해 안에 한·○ 정상회담이 열릴까?", desc: "실무 협의가 진행 중이라는 보도가 있습니다.", rule: "12월 31일까지 양국 정상이 대면 회담을 하면 '예'입니다. 다자회의 중 약식 회동은 제외합니다.", source: "외교부 보도자료", closes: d(24), seed: 0.72, volume: 18900, people: 154 },
  { id: "m06", category: "정당", title: "나래당 전당대회에서 1차 투표로 대표가 확정될까?", desc: "후보 3명이 출마했습니다. 과반 득표자가 없으면 결선으로 갑니다.", rule: "1차 투표에서 과반 득표자가 나와 결선 없이 확정되면 '예'입니다.", source: "나래당 선거관리위원회 발표", closes: d(13), seed: 0.55, volume: 26400, people: 241, related: ["p005", "p012", "p021"] },
  { id: "m07", category: "선거", title: "○○시장 보궐선거 투표율이 40%를 넘을까?", desc: "선거 관련 질문은 선거일 전 6일 동안 확률을 표시하지 않습니다.", rule: "중앙선거관리위원회가 발표한 최종 투표율이 40.0% 이상이면 '예'입니다.", source: "중앙선거관리위원회 선거통계시스템", closes: d(4), seed: 0.47, volume: 12800, people: 133, electionDate: d(4) },
  { id: "m08", category: "국회", title: "이번 달 본회의 출석률이 90%를 넘을까?", desc: "지난달 평균 출석률은 87%였습니다.", rule: "이번 달 열린 본회의의 평균 재석률이 90.0% 이상이면 '예'입니다.", source: "열린국회정보 본회의 출결 현황", closes: d(20), seed: 0.36, volume: 9400, people: 97 },
  { id: "m09", category: "정책", title: "기준 중위소득 인상률이 지난해보다 높게 결정될까?", desc: "", rule: "중앙생활보장위원회 의결 인상률이 전년도 인상률을 초과하면 '예'입니다.", source: "보건복지부 보도자료", closes: d(-6), seed: 0.66, volume: 15200, people: 160, result: "yes" },
  { id: "m10", category: "국회", title: "국정감사 기간에 증인 불출석 고발이 5건 이상 의결될까?", desc: "", rule: "국정감사 종료 후 30일 안에 상임위에서 의결된 고발 건수로 판정합니다.", source: "국회 상임위원회 회의록", closes: d(-15), seed: 0.31, volume: 11100, people: 118, result: "no" },
  { id: "m11", category: "정부", title: "3분기 국정 지지도 평균이 2분기보다 높을까?", desc: "", rule: "기준 조사기관의 분기 평균 긍정 평가를 비교합니다.", source: "중앙선거여론조사심의위원회 등록 조사", closes: d(-30), seed: 0.44, volume: 20600, people: 215, result: "no" },
];
export const getMarket = (id: string) => markets.find((m) => m.id === id);

/* ───────── 여론조사·순위·토론 (가상) ───────── */
export const surveys = [
  { org: "조사기관 A", date: "12월 1주", pos: 40, neg: 50, hold: 10 },
  { org: "조사기관 B", date: "11월 4주", pos: 36.3, neg: 60.6, hold: 3.1 },
  { org: "조사기관 C", date: "11월 4주", pos: 43, neg: 45, hold: 12 },
];
export const partyPolls = [38, 33, 6, 23];
export const leaders = Array.from({ length: 20 }, (_, i) => ({ nick: `예보관${i + 1}`, hit: Math.round(81 - i * 1.4), count: 60 - i * 2, points: Math.round(9800 - i * 380 + rnd(i + 3) * 200) }));
export const posts = Array.from({ length: 14 }, (_, i) => ({ id: `t${14 - i}`, title: `토론 글 제목 예시 ${14 - i}`, body: "본문 예시입니다. 예보 근거나 반대 의견을 자유롭게 나눕니다.", nick: `예보관${1 + (i % 7)}`, date: d(-Math.floor(i / 3)), views: 5 + Math.floor(rnd(i + 5) * 80) }));
