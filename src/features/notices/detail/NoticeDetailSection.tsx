import { useNavigate } from "react-router-dom";
import { ListHeader } from "@/ui/list/ListHeader";
import { AccentButton, SecondaryButton, DangerButton } from "@/ui/components";
import { formatYmd } from "@/utils/format";
import formStyles from "@/ui/layout/FormLayout.module.css";
import { DetailItem } from "@/ui/layout/DetailItem";
import { RichTextViewer } from "@/ui/components";
import { useNoticeDetail } from "./useNoticeDetail";

type NoticeDetailSectionProps = {
  id: number;
};

export function NoticeDetailSection({ id }: NoticeDetailSectionProps) {
  const navigate = useNavigate();

  const { detail, loading, deleteNotice, restoreNotice } = useNoticeDetail({
    id,
    onError: () => {
      alert("공지사항 정보를 불러오는 중 오류가 발생했습니다.");
      navigate("/notices");
    },
  });

  if (loading) return <div>Loading...</div>;
  if (!detail) return <div>Notice not found.</div>;

  return (
    <div>
      <ListHeader
        title={`Notice #${detail.id}`}
        subtitle={detail.title}
        rightSlot={
          <>
            <SecondaryButton type="button" onClick={() => navigate("/notices")}>
              Back
            </SecondaryButton>

            {!detail.deleted && (
              <DangerButton type="button" onClick={deleteNotice}>
                Delete
              </DangerButton>
            )}

            {detail.deleted && (
              <AccentButton type="button" onClick={restoreNotice}>
                Restore
              </AccentButton>
            )}

            <AccentButton
              type="button"
              onClick={() => navigate(`/notices/${detail.id}/edit`)}
            >
              Edit
            </AccentButton>
          </>
        }
      />

      <div className={formStyles.detailWrapper}>
        <DetailItem label="Title">{detail.title}</DetailItem>
        <DetailItem label="Views">{detail.viewCount}</DetailItem>
        <DetailItem label="Pinned">{detail.pinned ? "Y" : "N"}</DetailItem>
        <DetailItem label="Deleted">{detail.deleted ? "Y" : "N"}</DetailItem>
        <DetailItem label="Exposure">
          {(formatYmd(detail.exposureStartAt) ?? "-")} ~{" "}
          {(formatYmd(detail.exposureEndAt ?? undefined) ?? "")}
        </DetailItem>
        <DetailItem label="Content">
          <RichTextViewer className="richTextEditorContent" value={detail.content} />
        </DetailItem>
        <DetailItem label="Created">
          {formatYmd(detail.createdAt) ?? "-"}
        </DetailItem>
        <DetailItem label="Updated">
          {formatYmd(detail.updatedAt) ?? "-"}
        </DetailItem>
      </div>
    </div>
  );
}