import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { noticeApi, type NoticesListData } from "@/api/noticeApi";
import { theme } from "@/ui/theme";
import { AccentButton } from "@/ui/components";
import { ListSearchBar } from "@/ui/list/ListSearchBar";
import { ListPagination } from "@/ui/list/ListPagination";
import { ListSummary } from "@/ui/list/ListSummary";
import { ListState } from "@/ui/list/ListState";
import { ListHeader } from "@/ui/list/ListHeader";
import { formatYmd } from "@/utils/format";
import { useNoticeListSearchParams } from "@/pages/notices/useNoticeListSearchParams";
import styles from "@/ui/layout/TablePageLayout.module.css";
import filterStyles from "@/ui/filter/FilterBox.module.css";
import { FilterSelect } from "@/ui/filter/FilterSelect";
import { DatePeriodFilter, type DatePeriodChange } from "@/ui/filter/DatePeriodFilter";

export default function NoticesPage() {
  const navigate = useNavigate();

  const {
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
  } = useNoticeListSearchParams();

    const handleCreate = () => {
    navigate("/notices/new");
  };

  const handleExposureStartChange = (next: DatePeriodChange) => {
    updateParams({
      page: 1,
      exposureStartFrom: next.from,
      exposureStartTo: next.to,
    });
  };

  const handleExposureEndChange = (next: DatePeriodChange) => {
    updateParams({
      page: 1,
      exposureEndFrom: next.from,
      exposureEndTo: next.to,
    });
  };

  const [input, setInput] = useState(q);
  const queryKey = useMemo(
    () => [
      "notices",
      { page, size, q, pinned, deleted, exposureStartFrom, exposureStartTo, exposureEndFrom, exposureEndTo },
    ],
    [page, size, q, pinned, deleted, exposureStartFrom, exposureStartTo, exposureEndFrom, exposureEndTo],
  );

  const { data, isLoading, isError, error, isFetching } = useQuery<NoticesListData>({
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

  const items = data?.items ?? [];
  const meta = data?.pageMeta;

  const totalCount = meta?.totalCount ?? 0;
  const totalPages = meta?.totalPages ?? 1;
  const hasNext = meta?.hasNext ?? false;

  return (
    <div>
      <ListHeader
        title="Notices"
        subtitle="공지사항"
        isFetching={isFetching}
        rightSlot={
          <>
            <AccentButton type="button" onClick={handleCreate}>
              New Notice
            </AccentButton>
          </>
        }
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
        placeholder="검색 (title)"
      />

      <div className={filterStyles.wrapper}>
        <FilterSelect
          label="Pinned"
          value={pinned ?? ""}
          onChange={(next) =>
            updateParams({
              page: 1,
              pinned: next === "" ? undefined : (next as "Y" | "N"),
            })
          }
        />

        <FilterSelect
          label="Deleted"
          value={deleted ?? ""}
          onChange={(next) =>
            updateParams({
              page: 1,
              deleted: next === "" ? undefined : (next as "Y" | "N"),
            })
          }
        />

        <DatePeriodFilter
          fromLabel="Exposure Start From"
          toLabel="Exposure Start To"
          from={exposureStartFrom}
          to={exposureStartTo}
          onChange={handleExposureStartChange}
        />

        <DatePeriodFilter
          fromLabel="Exposure End From"
          toLabel="Exposure End To"
          from={exposureEndFrom}
          to={exposureEndTo}
          onChange={handleExposureEndChange}
        />

        <button
          type="button"
          className={filterStyles.resetButton}
          onClick={() =>
            updateParams({
              page: 1,
              pinned: undefined,
              deleted: undefined,
              exposureStartFrom: undefined,
              exposureStartTo: undefined,
              exposureEndFrom: undefined,
              exposureEndTo: undefined,
            })
          }
        >
          Filter Reset
        </button>
      </div>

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
                  <th className={styles.cellDefault}>Title</th>
                  <th className={styles.cellDefault}>Pinned</th>
                  <th className={styles.cellDefault}>Exposure</th>
                  <th className={styles.cellDefault}>Deleted</th>
                  <th className={styles.cellDefault}>Views</th>
                  <th className={styles.cellCreated}>Created</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr className={styles.emptyRow}>
                    <td colSpan={7}>No data</td>
                  </tr>
                ) : (
                  items.map((n) => (
                    <tr 
                      key={n.id} 
                      className={styles.dataRow}
                      style={{ borderBottom: `1px solid ${theme.colors.surface}` }}
                    >
                      <td className={styles.cellId}>{n.id}</td>
                      <td className={styles.cellDefault}>
                        <Link to={`/notices/${n.id}`} className={styles.rowLink}>
                          {n.title}
                        </Link>
                      </td>
                      <td className={styles.cellDefault}>{n.pinned ? "Y" : "N"}</td>
                      <td className={styles.cellDefault}>
                        {(formatYmd(n.exposureStartAt) ?? "-")} ~ {(formatYmd(n.exposureEndAt) ?? "")}
                      </td>
                      <td className={styles.cellDefault}>{n.deleted ? "Y" : "N"}</td>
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
      </ListState>
    </div>
  );
}