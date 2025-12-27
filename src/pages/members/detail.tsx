// src/pages/members/MemberDetailPage.tsx
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { SecondaryButton } from "@/ui/components";
import { ListHeader } from "@/ui/list/ListHeader";
import formStyles from "@/ui/layout/FormLayout.module.css";
import { formatMobileNo, formatDateTime } from "@/utils/format";
import { memberApi, type MemberDetail } from "@/api/memberApi";
import { DetailItem } from "@/ui/layout/DetailItem";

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
      <ListHeader
        title={`Member #${m.id}`}
        subtitle={m.name}
        rightSlot={
          <>
            <SecondaryButton type="button" onClick={() => navigate("/members")}>
              Back
            </SecondaryButton>
          </>
        }
      />

      <div className={formStyles.detailWrapper}>
        <DetailItem label="Email">{m.email}</DetailItem>
        <DetailItem label="Name">{m.name}</DetailItem>
        <DetailItem label="Nickname">{m.nickname || "-"}</DetailItem>
        <DetailItem label="Status">{m.status || "-"}</DetailItem>
        <DetailItem label="Locked">{m.locked ? "Y" : "N"}</DetailItem>
        <DetailItem label="Mobile">{formatMobileNo(m.mobileNo) || "-"}</DetailItem>
        <DetailItem label="Roles">
          {m.roleNames && m.roleNames.length > 0 ? m.roleNames.join(", ") : "-"}
        </DetailItem>
        <DetailItem label="Postcode">{m.postcode || "-"}</DetailItem>
        <DetailItem label="Address">
          {m.roadNameAddr ? `${m.roadNameAddr} ${m.dtlAddr}` : "-"}
        </DetailItem>
        <DetailItem label="CreatedAt">{formatDateTime(m.createdAt) || "-"}</DetailItem>
        <DetailItem label="UpdatedAt">{formatDateTime(m.updatedAt) || "-"}</DetailItem>
      </div>
    </div>
  );
}