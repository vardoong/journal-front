
export function formatYmd(value?: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  // backend가 Z(UTC)로 내려주므로 UTC 기준 YYYY-MM-DD
  return d.toISOString().slice(0, 10);
}