// src/pages/members/index.tsx
import { Link, useSearchParams } from "react-router-dom";
import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { theme } from "@/ui/theme";
import { Card, PrimaryButton, SecondaryButton, Select, TextInput } from "@/ui/components";
import { formatMobileNo, formatYmd } from "@/utils/format";
import { parsePage, parseSize, PAGE_SIZE_OPTIONS } from "@/utils/pagination";
import styles from "@/ui/layout/TablePageLayout.module.css";
import { memberApi, type MembersListData } from "@/api/memberApi";

export default function MembersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parsePage(searchParams.get("page"));
  const size = parseSize(searchParams.get("size"));
  const q = searchParams.get("q") ?? "";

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
        <h1 style={{ margin: 0 }}>Members</h1>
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
            placeholder="검색 (email/name)"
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

          <div className={styles.pagination}>
            <SecondaryButton type="button" disabled={page <= 1} onClick={() => updateParams({ page: page - 1 })}>
              Prev
            </SecondaryButton>
            <PrimaryButton type="button" disabled={!hasNext} onClick={() => updateParams({ page: page + 1 })}>
              Next
            </PrimaryButton>

            <div className={styles.goInputWrapper}>
              <span className={styles.goLabel}>Go</span>
              <TextInput
                type="number"
                min={1}
                max={totalPages}
                defaultValue={page}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  const v = Number((e.target as HTMLInputElement).value);
                  if (!Number.isFinite(v)) return;
                  updateParams({ page: Math.min(Math.max(v, 1), totalPages) });
                }}
                className={styles.goInput}
              />
              <span className={styles.enterHint}>(enter)</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}