import type { PageMeta } from "@/api/types/pagination";

export function isPageMeta(x: unknown): x is PageMeta {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.page === "number" &&
    typeof o.size === "number" &&
    typeof o.totalCount === "number" &&
    typeof o.totalPages === "number" &&
    typeof o.hasNext === "boolean"
  );
}