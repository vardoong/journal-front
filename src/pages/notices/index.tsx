import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { noticeApi, type NoticesListData } from "@/api/noticeApi";
import { theme } from "@/ui/theme";
import { Card, PrimaryButton, SecondaryButton, Select, TextInput } from "@/ui/components";
import { formatYmd } from "@/utils/format";
import { parsePage, parseSize, PAGE_SIZE_OPTIONS } from "@/utils/pagination";
import styles from "@/ui/layout/TablePageLayout.module.css";

export default function NoticesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parsePage(searchParams.get("page"));
  const size = parseSize(searchParams.get("size"));
  const q = searchParams.get("q") ?? "";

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

  return (
    <div>
      <div className={styles.headerRow}>
        <h1 style={{ margin: 0 }}>Notices</h1>
        {isFetching && <span className={styles.refreshing}>(refreshing...)</span>}
      </div>

      <Card className={styles.searchCard}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ page: 1, q: input.trim() });
          }}
          className={styles.searchForm}
        >
          <TextInput
            placeholder="검색 (title)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className={styles.searchInput}
          />
          <PrimaryButton type="submit">Search</PrimaryButton>
          <SecondaryButton
            type="button"
            onClick={() => {
              setInput("");
              updateParams({ page: 1, q: "" });
            }}
          >
            Clear
          </SecondaryButton>

          <div className={styles.sizeSelector}>
            <span className={styles.sizeLabel}>Size</span>
            <Select value={size} onChange={(e) => updateParams({ page: 1, size: Number(e.target.value) })}>
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
          </div>
        </form>
      </Card>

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

          <div className={styles.pagination}>
            <SecondaryButton type="button" disabled={page <= 1} onClick={() => updateParams({ page: page - 1 })}>
              Prev
            </SecondaryButton>
            <PrimaryButton type="button" disabled={!meta?.hasNext} onClick={() => updateParams({ page: page + 1 })}>
              Next
            </PrimaryButton>
          </div>
        </>
      )}
    </div>
  );
}