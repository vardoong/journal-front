import { useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { noticeApi, type NoticesListData } from "@/api/noticeApi";
import type { NoticeListSearchState } from "./useNoticeListSearchParams";

export function useNoticeListQuery(params: NoticeListSearchState) {
  const { page, size, q, pinned, deleted, exposureStartFrom, exposureStartTo, exposureEndFrom, exposureEndTo } =
    params;

  const queryKey = useMemo(
    () => [
      "notices",
      { page, size, q, pinned, deleted, exposureStartFrom, exposureStartTo, exposureEndFrom, exposureEndTo },
    ],
    [page, size, q, pinned, deleted, exposureStartFrom, exposureStartTo, exposureEndFrom, exposureEndTo],
  );

  const queryResult = useQuery<NoticesListData>({
    queryKey,
    queryFn: () =>
      noticeApi.getList({
        page,
        size,
        q,
        pinned,
        deleted,
        exposureStartFrom,
        exposureStartTo,
        exposureEndFrom,
        exposureEndTo,
      }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  return queryResult;
}