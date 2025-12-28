import { useSearchParams } from "react-router-dom";
import { parsePage, parseSize } from "@/utils/pagination";

type MemberListSearchState = {
  page: number;
  size: number;
  q: string;
};

export function useMemberListSearchParams(): MemberListSearchState & {
  updateParams: (next: Partial<MemberListSearchState>) => void;
} {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parsePage(searchParams.get("page"));
  const size = parseSize(searchParams.get("size"));
  const q = searchParams.get("q") ?? "";

  function updateParams(next: Partial<MemberListSearchState>) {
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