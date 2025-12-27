import { useSearchParams } from "react-router-dom";
import { parsePage, parseSize } from "@/utils/pagination";

type ListSearchParams = {
  page: number;
  size: number;
  q: string;
  updateParams: (next: Partial<{ page: number; size: number; q: string }>) => void;
};

export function useListSearchParams(): ListSearchParams {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parsePage(searchParams.get("page"));
  const size = parseSize(searchParams.get("size"));
  const q = searchParams.get("q") ?? "";

  function updateParams(next: Partial<{ page: number; size: number; q: string }>) {
    const nextPage = next.page ?? page;
    const nextSize = next.size ?? size;
    const nextQ = next.q ?? q;

    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      sp.set("page", String(nextPage));
      sp.set("size", String(nextSize));
      if (nextQ) sp.set("q", nextQ);
      else sp.delete("q");
      return sp;
    });
  }

  return { page, size, q, updateParams };
}