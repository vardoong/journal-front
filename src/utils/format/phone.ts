
export function formatMobileNo(value?: string): string | undefined {
  if (!value) return undefined;
  const digits = value.replace(/\D/g, "");

  // 11자리(예: 01012345678)만 3-4-4로 포맷
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}`;
  }

  return value;
}