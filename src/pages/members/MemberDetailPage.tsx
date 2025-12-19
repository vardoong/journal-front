// src/pages/members/MemberDetailPage.tsx
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, PrimaryButton, SecondaryButton } from "@/ui/components";
import { theme } from "@/ui/theme";
import { formatMobileNo, formatDateTime } from "@/utils/format";
import { memberApi, type MemberDetail } from "@/api/memberApi";

export default function MemberDetailPage() {
  const { memberId } = useParams<{ memberId: string }>();
  const navigate = useNavigate();

  const id = Number(memberId);
  const enabled = Number.isFinite(id) && id > 0;

  const { data, isLoading, isError, error } = useQuery<MemberDetail>({
    queryKey: ["memberDetail", id],
    queryFn: () => memberApi.getDetail(id),
    enabled,
    staleTime: 10_000,
  });

  if (!enabled) {
    return <div>잘못된 member id 입니다.</div>;
  }

  if (isLoading) return <div>Loading...</div>;

  if (isError || !data) {
    return (
      <div style={{ whiteSpace: "pre-wrap" }}>
        Error: {String((error as Error)?.message ?? error ?? "no data")}
      </div>
    );
  }

  const m = data;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <h1 style={{ margin: 0 }}>Member Detail</h1>
        <span style={{ fontSize: 12, color: theme.colors.muted }}>#{m.id}</span>
      </div>

      <Card style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", rowGap: 8, columnGap: 16 }}>
          <div style={{ fontWeight: 600 }}>Email</div>
          <div>{m.email}</div>

          <div style={{ fontWeight: 600 }}>Name</div>
          <div>{m.name}</div>

          <div style={{ fontWeight: 600 }}>Nickname</div>
          <div>{m.nickname || "-"}</div>

          <div style={{ fontWeight: 600 }}>Status</div>
          <div>{m.status || "-"}</div>

          <div style={{ fontWeight: 600 }}>Locked</div>
          <div>{m.locked ? "Y" : "N"}</div>

          <div style={{ fontWeight: 600 }}>Mobile</div>
          <div>{formatMobileNo(m.mobileNo) || "-"}</div>

          <div style={{ fontWeight: 600 }}>Roles</div>
          <div>{m.roleNames && m.roleNames.length > 0 ? m.roleNames.join(", ") : "-"}</div>

          <div style={{ fontWeight: 600 }}>Postcode</div>
          <div>{m.postcode || "-"}</div>

          <div style={{ fontWeight: 600 }}>Address</div>
          <div>{m.roadNameAddr ? `${m.roadNameAddr} ${m.dtlAddr}` : "-"}</div>

          <div style={{ fontWeight: 600 }}>CreatedAt</div>
          <div>{formatDateTime(m.createdAt) || "-"}</div>

          <div style={{ fontWeight: 600 }}>UpdatedAt</div>
          <div>{formatDateTime(m.updatedAt) || "-"}</div>
        </div>
      </Card>

      <div style={{ display: "flex", gap: 8 }}>
        <SecondaryButton type="button" onClick={() => navigate(-1)}>
          Back
        </SecondaryButton>
        <PrimaryButton type="button" onClick={() => navigate("/members")}>
          Go to list
        </PrimaryButton>
      </div>
    </div>
  );
}