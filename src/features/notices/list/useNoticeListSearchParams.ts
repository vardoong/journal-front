import { useSearchParams } from "react-router-dom";
import { parsePage, parseSize } from "@/utils/pagination";

export type NoticeListSearchState = {
  page: number;
  size: number;
  q: string;
  pinned?: boolean;
  deleted?: boolean;
  exposureStartFrom?: string;
  exposureStartTo?: string;
  exposureEndFrom?: string;
  exposureEndTo?: string;
};

export function useNoticeListSearchParams(): NoticeListSearchState & {
  updateParams: (next: Partial<NoticeListSearchState>) => void;
} {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parsePage(searchParams.get("page"));
  const size = parseSize(searchParams.get("size"));
  const q = searchParams.get("q") ?? "";

  const pinnedParam = searchParams.get("pinned");
  const pinned =
    pinnedParam === null ? undefined : pinnedParam === "true";

  const deletedParam = searchParams.get("deleted");
  const deleted =
    deletedParam === null ? undefined : deletedParam === "true";

  const exposureStartFrom = searchParams.get("exposureStartFrom") ?? undefined;
  const exposureStartTo = searchParams.get("exposureStartTo") ?? undefined;
  const exposureEndFrom = searchParams.get("exposureEndFrom") ?? undefined;
  const exposureEndTo = searchParams.get("exposureEndTo") ?? undefined;

  function updateParams(next: Partial<NoticeListSearchState>) {
    const nextPage = next.page ?? page;
    const nextSize = next.size ?? size;
    const nextQ = next.q ?? q;

    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      sp.set("page", String(nextPage));
      sp.set("size", String(nextSize));

      if (nextQ) sp.set("q", nextQ);
      else sp.delete("q");

      if ("pinned" in next) {
        if (typeof next.pinned === "boolean") {
          sp.set("pinned", String(next.pinned));
        } else {
          sp.delete("pinned");
        }
      }

      if ("deleted" in next) {
        if (typeof next.deleted === "boolean") {
          sp.set("deleted", String(next.deleted));
        } else {
          sp.delete("deleted");
        }
      }

      if ("exposureStartFrom" in next) {
        if (next.exposureStartFrom) {
          sp.set("exposureStartFrom", next.exposureStartFrom);
        } else {
          sp.delete("exposureStartFrom");
        }
      }

      if ("exposureStartTo" in next) {
        if (next.exposureStartTo) {
          sp.set("exposureStartTo", next.exposureStartTo);
        } else {
          sp.delete("exposureStartTo");
        }
      }

      if ("exposureEndFrom" in next) {
        if (next.exposureEndFrom) {
          sp.set("exposureEndFrom", next.exposureEndFrom);
        } else {
          sp.delete("exposureEndFrom");
        }
      }

      if ("exposureEndTo" in next) {
        if (next.exposureEndTo) {
          sp.set("exposureEndTo", next.exposureEndTo);
        } else {
          sp.delete("exposureEndTo");
        }
      }

      return sp;
    });
  }

  return {
    page,
    size,
    q,
    pinned,
    deleted,
    exposureStartFrom,
    exposureStartTo,
    exposureEndFrom,
    exposureEndTo,
    updateParams,
  };
}