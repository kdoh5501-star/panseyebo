// 확률을 날씨로 읽습니다. 70% 이상 맑음 · 50% 이상 구름 조금 · 30% 이상 흐림 · 그 아래 비
export function weatherOf(p: number) { return p >= 0.7 ? "맑음" : p >= 0.5 ? "구름 조금" : p >= 0.3 ? "흐림" : "비"; }
const Sun = ({ cx = 24, cy = 24, r = 9 }) => (<g><circle cx={cx} cy={cy} r={r} fill="var(--sun)" />{Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={cx + Math.cos(a) * (r + 4)} y1={cy + Math.sin(a) * (r + 4)} x2={cx + Math.cos(a) * (r + 8)} y2={cy + Math.sin(a) * (r + 8)} stroke="var(--sun)" strokeWidth="2.6" strokeLinecap="round" />; })}</g>);
const Cloud = ({ fill = "var(--cloud)", y = 0 }) => (<path transform={`translate(0 ${y})`} d="M14 36a8 8 0 0 1 .9-15.95A11 11 0 0 1 36 22.2 7 7 0 0 1 35 36Z" fill={fill} />);
export function Weather({ p, size = 40, hidden = false }: { p: number; size?: number; hidden?: boolean }) {
  const w = weatherOf(p);
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={hidden ? "표시 제한" : w} className="wx">
      {hidden ? (<g><Cloud fill="var(--line-strong)" /><path d="M21 27h6M24 24v6" stroke="#fff" strokeWidth="0" /><rect x="18" y="26" width="12" height="3" rx="1.5" fill="#fff" /></g>)
        : w === "맑음" ? <Sun />
        : w === "구름 조금" ? (<g><Sun cx={31} cy={17} r={7} /><Cloud fill="#fff" y={2} /><path transform="translate(0 2)" d="M14 36a8 8 0 0 1 .9-15.95A11 11 0 0 1 36 22.2 7 7 0 0 1 35 36Z" fill="none" stroke="var(--cloud)" strokeWidth="2" /></g>)
        : w === "흐림" ? <Cloud y={-2} />
        : (<g><Cloud y={-6} />{[17, 24, 31].map((x) => <line key={x} x1={x} y1={35} x2={x - 3} y2={43} stroke="var(--rain)" strokeWidth="2.6" strokeLinecap="round" />)}</g>)}
    </svg>
  );
}
export function Mark({ size = 30 }: { size?: number }) {
  return (<svg width={size} height={size} viewBox="0 0 48 48" aria-hidden><Sun cx={30} cy={18} r={8} /><path d="M10 40a9 9 0 0 1 1-17.9A12 12 0 0 1 34 24.5 8 8 0 0 1 33 40Z" fill="var(--ink)" /></svg>);
}
