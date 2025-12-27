import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { noticeApi, type NoticesListData } from "@/api/noticeApi";
import { theme } from "@/ui/theme";
import { Card } from "@/ui/components";
import { ListSearchBar } from "@/ui/list/ListSearchBar";
import { ListPagination } from "@/ui/list/ListPagination";
import { formatYmd } from "@/utils/format";
import { useListSearchParams } from "@/hooks/useListSearchParams";
import styles from "@/ui/layout/TablePageLayout.module.css";

export default function NoticesPage() {
  const { page, size, q, updateParams } = useListSearchParams();

  const [input, setInput] = useState(q);
  const queryKey = useMemo(() => ["notices", { page, size, q }], [page, size, q]);

  const { data, isLoading, isError, error, isFetching } = useQuery<NoticesListData>({
    queryKey,
    queryFn: () => noticeApi.getList({ page, size, q }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const items = data?.items ?? [];
  const meta = data?.pageMeta;

  const totalCount = meta?.totalCount ?? 0;
  const totalPages = meta?.totalPages ?? 1;
  const hasNext = meta?.hasNext ?? false;

  return (
    <div>
      <div className={styles.headerRow}>
        <h1 style={{ margin: 0 }}>Notices</h1>
        {isFetching && <span className={styles.refreshing}>(refreshing...)</span>}
      </div>

      <ListSearchBar
        keyword={input}
        onKeywordChange={setInput}
        onSubmit={() => updateParams({ page: 1, q: input.trim() })}
        onClear={() => {
          setInput("");
          updateParams({ page: 1, q: "" });
        }}
        size={size}
        onSizeChange={(nextSize) => updateParams({ page: 1, size: nextSize })}
        placeholder="검색 (title)"
      />

      {isLoading && <div>Loading...</div>}

      {isError && (
        <Card>
          <div style={{ whiteSpace: "pre-wrap" }}>
            Error: {String((error as Error)?.message ?? error)}
            {"\n"}
            (백엔드 엔드포인트/응답이 다르면 noticeApi.getList() 구현이나 응답 타입을 맞춰줘야 함)
          </div>
        </Card>
      )}

      {!isLoading && !isError && (
        <>
          <div className={styles.summaryText}>
            total: {meta?.totalCount ?? 0} / page: {page} / pages: {meta?.totalPages ?? 1}
          </div>

          <div
            className={styles.tableWrapper}
            style={{
              border: `1px solid ${theme.colors.surface}`,
              backgroundColor: theme.colors.bg,
            }}
          >
            <table className={styles.table}>
              <thead>
                <tr
                  className={styles.tableHeadRow}
                  style={{
                    borderBottom: `1px solid ${theme.colors.bg}`,
                    backgroundColor: theme.colors.surface,
                  }}
                >
                  <th className={styles.cellId}>ID</th>
                  <th className={styles.cellDefault}>Title</th>
                  <th className={styles.cellDefault}>Pinned</th>
                  <th className={styles.cellDefault}>Exposure</th>
                  <th className={styles.cellDefault}>Views</th>
                  <th className={styles.cellCreated}>Created</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr className={styles.emptyRow}>
                    <td colSpan={6}>No data</td>
                  </tr>
                ) : (
                  items.map((n) => (
                    <tr 
                      key={n.id} 
                      className={styles.dataRow}
                      style={{ borderBottom: `1px solid ${theme.colors.surface}` }}
                    >
                      <td className={styles.cellId}>{n.id}</td>
                      <td className={styles.cellDefault}>{n.title}</td>
                      <td className={styles.cellDefault}>{n.pinned ? "Y" : "N"}</td>
                      <td className={styles.cellDefault}>
                        {(formatYmd(n.exposureStartAt) ?? "-")} ~ {(formatYmd(n.exposureEndAt) ?? "-")}
                      </td>
                      <td className={styles.cellDefault}>{n.viewCount ?? "-"}</td>
                      <td className={styles.cellDefault}>{formatYmd(n.createdAt) ?? "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <ListPagination
            page={page}
            totalPages={totalPages}
            hasNext={hasNext}
            onChangePage={(nextPage) => updateParams({ page: nextPage })}
            showGoInput
          />
        </>
      )}
    </div>
  );
}