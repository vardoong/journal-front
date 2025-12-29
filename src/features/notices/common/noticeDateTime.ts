// date: "2025-12-29", time: "13:30" -> "2025-12-29T13:30:00Z"
export function buildInstant(date: string, time: string) {
  if (!date) return undefined;
  const t = time || "00:00";
  return `${date}T${t}:00Z`;
}

// ISO 문자열(또는 서버에서 받은 문자열)을 date/time input 값으로 분리
export function splitInstant(value?: string | null) {
  if (!value) return { date: "", time: "" };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: "", time: "" };

  const iso = d.toISOString(); // 예: 2025-12-11T00:00:00.000Z
  const [date, timePart] = iso.split("T");
  const time = timePart.slice(0, 5); // "HH:mm"

  return { date, time };
}