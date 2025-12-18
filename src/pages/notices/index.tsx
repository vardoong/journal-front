import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { http, unwrapApiData } from "@/api/http";
import { theme } from "@/ui/theme";
import { Card, PrimaryButton, SecondaryButton, Select, TextInput } from "@/ui/components";

type NoticeItem = {
  id: number;
  title: string;
  pinned?: boolean;
  viewCount?: number;
  exposureStartAt?: string;
  exposureEndAt?: string;
  createdAt?: string;
};

type PageMeta = {
  page: number; // 1-based
  size: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
};

type NoticesListData = {
  items: NoticeItem[];
  pageMeta: PageMeta;
};

function isNoticeItem(x: unknown): x is NoticeItem {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "number" && typeof o.title === "string";
}

function isPageMeta(x: unknown): x is PageMeta {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.page === "number" &&
    typeof o.size === "number" &&
    typeof o.totalCount === "number" &&
    typeof o.totalPages === "number" &&
    typeof o.hasNext === "boolean"
  );
}

function isNoticesListData(x: unknown): x is NoticesListData {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  if (!Array.isArray(o.items)) return false;
  if (!isPageMeta(o.pageMeta)) return false;
  return o.items.every(isNoticeItem);
}

function formatYmd(value?: string): string {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toISOString().slice(0, 10);
}

async function fetchNotices(params: { page: number; size: number; q: string }) {
  const res = await http.get("/v1/admin/notices", {
    params: { page: params.page, size: params.size, q: params.q || undefined },
  });

  return unwrapApiData(res.data, isNoticesListData);
}

export default function NoticesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const size = Number(searchParams.get("size") ?? "20");
  const q = searchParams.get("q") ?? "";

  const [input, setInput] = useState(q);
  const queryKey = useMemo(() => ["notices", { page, size, q }], [page, size, q]);

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey,
    queryFn: () => fetchNotices({ page, size, q }),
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
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <h1 style={{ margin: 0 }}>Notices</h1>
        {isFetching && <span style={{ fontSize: 12 }}>(refreshing...)</span>}
      </div>

      <Card style={{ marginBottom: 12 }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ page: 1, q: input.trim() });
          }}
          style={{ display: "flex", gap: 8, alignItems: "center" }}
        >
          <TextInput placeholder="검색 (title)" value={input} onChange={(e) => setInput(e.target.value)} style={{ width: 280 }} />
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

          <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ fontSize: 12 }}>Size</span>
            <Select value={size} onChange={(e) => updateParams({ page: 1, size: Number(e.target.value) })}>
              {[10, 20, 50, 100].map((n) => (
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
            (백엔드 엔드포인트/응답이 다르면 fetchNotices() URL/params, guard를 맞춰줘야 함)
          </div>
        </Card>
      )}

      {!isLoading && !isError && (
        <>
          <div style={{ fontSize: 12, marginBottom: 8, opacity: 0.9 }}>
            total: {meta?.totalCount ?? 0} / page: {page} / pages: {meta?.totalPages ?? 1}
          </div>

          <div
            style={{
              overflow: "auto",
              border: `1px solid ${theme.colors.surface}`,
              borderRadius: 12,
              backgroundColor: theme.colors.bg,
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: `1px solid ${theme.colors.bg}`, backgroundColor: theme.colors.surface }}>
                  <th style={{ padding: 10, width: 80, color: theme.colors.text }}>ID</th>
                  <th style={{ padding: 10, color: theme.colors.text }}>Title</th>
                  <th style={{ padding: 10, width: 90, color: theme.colors.text }}>Pinned</th>
                  <th style={{ padding: 10, width: 200, color: theme.colors.text }}>Exposure</th>
                  <th style={{ padding: 10, width: 120, color: theme.colors.text }}>Views</th>
                  <th style={{ padding: 10, width: 140, color: theme.colors.text }}>Created</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: 12 }}>
                      No data
                    </td>
                  </tr>
                ) : (
                  items.map((n) => (
                    <tr key={n.id} style={{ borderBottom: `1px solid ${theme.colors.surface}` }}>
                      <td style={{ padding: 10 }}>{n.id}</td>
                      <td style={{ padding: 10 }}>{n.title}</td>
                      <td style={{ padding: 10 }}>{n.pinned ? "Y" : "N"}</td>
                      <td style={{ padding: 10 }}>{formatYmd(n.exposureStartAt)} ~ {formatYmd(n.exposureEndAt)}</td>
                      <td style={{ padding: 10 }}>{n.viewCount ?? "-"}</td>
                      <td style={{ padding: 10 }}>{formatYmd(n.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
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