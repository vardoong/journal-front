// src/pages/members/index.tsx
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { theme } from "@/ui/theme";
import { ListSearchBar } from "@/ui/list/ListSearchBar";
import { ListPagination } from "@/ui/list/ListPagination";
import { formatMobileNo, formatYmd } from "@/utils/format";
import { useListSearchParams } from "@/hooks/useListSearchParams";
import styles from "@/ui/layout/TablePageLayout.module.css";
import { memberApi, type MembersListData } from "@/api/memberApi";

export default function MembersPage() {
  const { page, size, q, updateParams } = useListSearchParams();

  const [input, setInput] = useState(q);
  const queryKey = useMemo(() => ["members", { page, size, q }], [page, size, q]);

  const { data, isLoading, isError, error, isFetching } = useQuery<MembersListData>({
    queryKey,
    queryFn: () => memberApi.getList({ page, size, q }),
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
        <h1 style={{ margin: 0 }}>Members</h1>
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
        placeholder="검색 (email/name)"
      />

      {isLoading && <div>Loading...</div>}

      {isError && (
        <div style={{ whiteSpace: "pre-wrap" }}>
          Error: {String((error as Error)?.message ?? error)}
          {"\n"}
          (백엔드 응답 포맷/엔드포인트가 다르면 memberApi.getList() 구현이나 응답 타입을 맞춰줘야 함)
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <div className={styles.summaryText}>
            total: {totalCount} / page: {meta?.page ?? page} / pages: {totalPages}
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
                  <th className={styles.cellDefault}>Email</th>
                  <th className={styles.cellDefault}>Name</th>
                  <th className={styles.cellDefault}>Nickname</th>
                  <th className={styles.cellDefault}>Status</th>
                  <th className={styles.cellDefault}>Locked</th>
                  <th className={styles.cellDefault}>MobileNo</th>
                  <th className={styles.cellDefault}>Roles</th>
                  <th className={styles.cellCreated}>Created</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr className={styles.emptyRow}>
                    <td colSpan={9}>No data</td>
                  </tr>
                ) : (
                  items.map((m) => (
                    <tr
                      key={m.id}
                      className={styles.dataRow}
                      style={{ borderBottom: `1px solid ${theme.colors.surface}` }}
                    >
                      <td className={styles.cellDefault}>{m.id}</td>
                      <td className={styles.cellDefault}>{m.email}</td>
                      <td className={styles.cellDefault}>
                        <Link to={`/members/${m.id}`} className={styles.rowLink}>
                          {m.name}
                        </Link>
                      </td>
                      <td className={styles.cellDefault}>{m.nickname ?? "-"}</td>
                      <td className={styles.cellDefault}>{m.status ?? "-"}</td>
                      <td className={styles.cellDefault}>{m.locked ? "Y" : "N"}</td>
                      <td className={styles.cellDefault}>{formatMobileNo(m.mobileNo) ?? "-"}</td>
                      <td className={styles.cellDefault}>{m.roleNames?.join(", ") ?? "-"}</td>
                      <td className={styles.cellDefault}>{formatYmd(m.createdAt) ?? "-"}</td>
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