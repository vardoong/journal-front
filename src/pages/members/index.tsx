// src/pages/members/index.tsx
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { theme } from "@/ui/theme";
import { ListSearchBar } from "@/ui/list/ListSearchBar";
import { ListPagination } from "@/ui/list/ListPagination";
import { ListSummary } from "@/ui/list/ListSummary";
import { ListState } from "@/ui/list/ListState";
import { ListHeader } from "@/ui/list/ListHeader";
import { formatMobileNo, formatYmd } from "@/utils/format";
import { useMemberListSearchParams } from "@/pages/members/useMemberListSearchParams";
import styles from "@/ui/layout/TablePageLayout.module.css";
import { memberApi, type MembersListData } from "@/api/memberApi";

export default function MembersPage() {
  const { page, size, q, updateParams } = useMemberListSearchParams();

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
      <ListHeader
        title="Members"
        subtitle={`전체 회원 목록`}
        isFetching={isFetching}
      />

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

      <ListState isLoading={isLoading} isError={isError} error={error}>
        <>
          <ListSummary totalCount={totalCount} page={meta?.page ?? page} totalPages={totalPages} />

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
      </ListState>
    </div>
  );
}