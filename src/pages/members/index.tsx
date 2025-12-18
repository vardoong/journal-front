import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { http, unwrapApiData } from "@/api/http";
import { theme } from "@/ui/theme";
import { Card, PrimaryButton, SecondaryButton, Select, TextInput } from "@/ui/components";
import { formatMobileNo, formatYmd } from "@/utils/format";
import type { PageEnvelope } from "@/api/types/pagination";
import { isPageMeta } from "@/api/guards/pagination";

type MemberListItem = {
  id: number;
  email: string;
  name: string;
  nickname?: string;
  mobileNo?: string;
  roleNames?: string[];
  createdAt?: string;
};

type MembersListData = PageEnvelope<MemberListItem>;

function isMemberListItem(x: unknown): x is MemberListItem {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "number" && typeof o.email === "string" && typeof o.name === "string";
}

function isMembersListData(x: unknown): x is MembersListData {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  if (!Array.isArray(o.items)) return false;
  if (!isPageMeta(o.pageMeta)) return false;
  return o.items.every(isMemberListItem);
}

async function fetchMembers(params: { page: number; size: number; q: string }) {
  // 예: GET /v1/admin/members?page=1&size=20&q=...
  const res = await http.get("/v1/admin/members", {
    params: { page: params.page, size: params.size, q: params.q || undefined },
  });

  return unwrapApiData(res.data, isMembersListData);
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
          (백엔드 응답 포맷/엔드포인트가 다르면 fetchMembers()의 URL/params, isMembersListData를 맞춰줘야 함)
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <div style={{ fontSize: 12, marginBottom: 8 }}>
            total: {totalCount} / page: {meta?.page ?? page} / pages: {totalPages}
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
                <tr
                  style={{
                    textAlign: "left",
                    borderBottom: `1px solid ${theme.colors.bg}`,
                    backgroundColor: theme.colors.surface,
                  }}
                >
                  <th style={{ padding: 10, width: 80, color: theme.colors.text }}>ID</th>
                  <th style={{ padding: 10, color: theme.colors.text }}>Email</th>
                  <th style={{ padding: 10, color: theme.colors.text }}>Name</th>
                  <th style={{ padding: 10, color: theme.colors.text }}>Nickname</th>
                  <th style={{ padding: 10, color: theme.colors.text }}>MobileNo</th>
                  <th style={{ padding: 10, color: theme.colors.text }}>Roles</th>
                  <th style={{ padding: 10, width: 180, color: theme.colors.text }}>Created</th>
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
                    <tr key={m.id} style={{ borderBottom: `1px solid ${theme.colors.surface}` }}>
                      <td style={{ padding: 10 }}>{m.id}</td>
                      <td style={{ padding: 10 }}>{m.email}</td>
                      <td style={{ padding: 10 }}>{m.name}</td>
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