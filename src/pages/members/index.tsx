import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { http, unwrapApiData } from "@/api/http";
import { Card, PrimaryButton, SecondaryButton, Select, TextInput, UI } from "@/app/layouts/AppLayout";

function formatMobileNo(value?: string): string | undefined {
  if (!value) return undefined;
  const digits = value.replace(/\D/g, "");

  // 11자리(예: 01012345678)만 3-4-4로 포맷
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}`;
  }

  return value;
}

function formatYmd(value?: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  // backend가 Z(UTC)로 내려주므로 UTC 기준 YYYY-MM-DD
  return d.toISOString().slice(0, 10);
}

type MemberListItem = {
  id: number;
  email: string;
  name: string;
  nickname?: string;
  mobileNo?: string;
  roleNames?: string[];
  createdAt?: string;
};

type PageMeta = {
  page: number;
  size: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
};

type MembersListData = {
  items: MemberListItem[];
  pageMeta: PageMeta;
};

type PageResult<T> = {
  items: T[];
  page: number; // 1-based
  size: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
};

function isMemberListItem(x: unknown): x is MemberListItem {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "number" && typeof o.email === "string";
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

function isMembersListData(x: unknown): x is MembersListData {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  if (!Array.isArray(o.items)) return false;
  if (!isPageMeta(o.pageMeta)) return false;
  return o.items.every(isMemberListItem);
}

async function fetchMembers(params: { page: number; size: number; q: string }) {
  // NOTE: 백엔드 엔드포인트/파라미터 명이 다르면 여기만 바꾸면 됨.
  // 예: GET /v1/admin/members?page=1&size=20&q=...
  const res = await http.get("/v1/admin/members", {
    params: { page: params.page, size: params.size, q: params.q || undefined },
  });
  const data = unwrapApiData(res.data, isMembersListData);
  return {
    items: data.items,
    page: data.pageMeta.page,
    size: data.pageMeta.size,
    totalCount: data.pageMeta.totalCount,
    totalPages: data.pageMeta.totalPages,
    hasNext: data.pageMeta.hasNext,
  } satisfies PageResult<MemberListItem>;
}

export default function MembersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const size = Number(searchParams.get("size") ?? "10");
  const q = searchParams.get("q") ?? "";

  const [input, setInput] = useState(q);

  const queryKey = useMemo(() => ["members", { page, size, q }], [page, size, q]);

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey,
    queryFn: () => fetchMembers({ page, size, q }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const hasNext = data?.hasNext ?? false;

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
        <h1 style={{ margin: 0 }}>Members</h1>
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
          <TextInput
            placeholder="검색 (email/name)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{ width: 280 }}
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
        <div style={{ whiteSpace: "pre-wrap" }}>
          Error: {String((error as Error)?.message ?? error)}
          {"\n"}
          (백엔드 응답 포맷/엔드포인트가 다르면 fetchMembers()의 URL/params, isPageResult를 맞춰줘야 함)
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <div style={{ fontSize: 12, marginBottom: 8 }}>
            total: {totalCount} / page: {page} / pages: {totalPages}
          </div>

          <div
            style={{
              overflow: "auto",
              border: `1px solid ${UI.colors.surface}`,
              borderRadius: 12,
              backgroundColor: UI.colors.bg,
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: `1px solid ${UI.colors.bg}`, backgroundColor: UI.colors.surface }}>
                  <th style={{ padding: 10, width: 80, color: UI.colors.text }}>ID</th>
                  <th style={{ padding: 10, color: UI.colors.text }}>Email</th>
                  <th style={{ padding: 10, color: UI.colors.text }}>Name</th>
                  <th style={{ padding: 10, color: UI.colors.text }}>Nickname</th>
                  <th style={{ padding: 10, color: UI.colors.text }}>MobileNo</th>
                  <th style={{ padding: 10, color: UI.colors.text }}>Roles</th>
                  <th style={{ padding: 10, width: 180, color: UI.colors.text }}>Created</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 12 }}>
                      No data
                    </td>
                  </tr>
                ) : (
                  items.map((m) => (
                    <tr key={m.id} style={{ borderBottom: "1px solid #393E46" }}>
                      <td style={{ padding: 10 }}>{m.id}</td>
                      <td style={{ padding: 10 }}>{m.email}</td>
                      <td style={{ padding: 10 }}>{m.name ?? "-"}</td>
                      <td style={{ padding: 10 }}>{m.nickname ?? "-"}</td>
                      <td style={{ padding: 10 }}>{formatMobileNo(m.mobileNo) ?? "-"}</td>
                      <td style={{ padding: 10 }}>{m.roleNames?.join(", ") ?? "-"}</td>
                      <td style={{ padding: 10 }}>{formatYmd(m.createdAt) ?? "-"}</td>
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
            <PrimaryButton type="button" disabled={!hasNext} onClick={() => updateParams({ page: page + 1 })}>
              Next
            </PrimaryButton>

            <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 12 }}>Go</span>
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
                style={{ width: 70 }}
              />
              <span style={{ fontSize: 12 }}>(enter)</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}