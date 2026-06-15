export function StatusBadge({ value }: { value: string }) {
  const normalized = value.toLowerCase().replaceAll(' ', '-');
  return <span className={`status status-${normalized}`}>{value}</span>;
}
