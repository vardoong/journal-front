type DateInput = string | number | Date | null | undefined;

/**
 * 공통 Date 파서
 * - string(ISO/날짜문자열), number(timestamp ms), Date 모두 지원
 */
function toDate(value: DateInput): Date | undefined {
  if (value === null || value === undefined) return undefined;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value;

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return undefined;
  return d;
}

/**
 * UTC 기반 값을 KST(+9) 기준 Date로 변환
 * - 백엔드가 ISO(예: 2025-01-12T03:22:11Z)로 내려준다고 가정
 */
function toKst(date: Date): Date {
  // getTime()은 UTC 기준 timestamp(ms)
  return new Date(date.getTime() + 9 * 60 * 60 * 1000);
}

/**
 * YYYY-MM-DD (KST 기준)
 */
export function formatYmd(value?: DateInput): string | undefined {
  const parsed = toDate(value);
  if (!parsed) return typeof value === "string" ? value : undefined;

  const kst = toKst(parsed);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const day = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * YYYY.MM.DD HH:mm:ss (KST 기준)
 */
export function formatDateTime(value?: DateInput): string {
  const parsed = toDate(value);
  if (!parsed) return value ? String(value) : "-";

  return parsed.toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
