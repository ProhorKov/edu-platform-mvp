export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="progress-wrap" aria-label={`Прогресс ${value}%`}>
      <div className="progress-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      <span>{value}%</span>
    </div>
  );
}
