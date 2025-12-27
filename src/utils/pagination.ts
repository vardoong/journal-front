export const DEFAULT_PAGE_SIZE = 10;

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

export function parsePage(raw: string | null): number {
  const page = Number(raw ?? "1");
  return Number.isFinite(page) && page > 0 ? page : 1;
}

export function parseSize(raw: string | null): PageSize {
  const n = Number(raw ?? String(DEFAULT_PAGE_SIZE));
  return (PAGE_SIZE_OPTIONS.includes(n as PageSize) ? n : DEFAULT_PAGE_SIZE) as PageSize;
}