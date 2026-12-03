// Ngưỡng màu hiển thị, khớp VERDICT_GOOD / VERDICT_MID ở backend (engine/analysis).
const VERDICT_GOOD = 66;
const VERDICT_MID = 51;

export default function Score({ value, label }: { value: number; label: string }) {
  const color = value >= VERDICT_GOOD ? 'var(--good)' : value >= VERDICT_MID ? 'var(--mid)' : 'var(--bad)';
  return (
    <span className="score" title={`${value}/100`}>
      <span className="score-bar" aria-hidden>
        <i style={{ width: `${value}%`, background: color }} />
      </span>
      <span style={{ color }}>{label}</span>
    </span>
  );
}
