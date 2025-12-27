import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { noticeApi, type NoticeDetail } from "@/api/noticeApi";
import { ListHeader } from "@/ui/list/ListHeader";
import { AccentButton, SecondaryButton, DangerButton } from "@/ui/components";
import { formatYmd } from "@/utils/format";
import formStyles from "@/ui/layout/FormLayout.module.css";
import { DetailItem } from "@/ui/layout/DetailItem";
import { RichTextViewer } from "@/ui/components";

export default function NoticeDetailPage() {
  const navigate = useNavigate();
  const { noticeId } = useParams<{ noticeId: string }>();

  const [detail, setDetail] = useState<NoticeDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const handleDelete = async () => {
    if (!detail) return;
    const ok = window.confirm("정말 삭제하시겠습니까?");
    if (!ok) return;

    try {
      await noticeApi.delete(detail.id);
      alert("삭제되었습니다.");
      // refresh detail
      setDetail({ ...detail, deleted: false });
    } catch (e) {
      console.error(e);
      alert("삭제 중 오류가 발생했습니다.");
    }
  };
    
  const handleRestore = async () => {
    if (!detail) return;
    const ok = window.confirm("삭제된 공지입니다. 복구하시겠습니까?");
    if (!ok) return;

    try {
      await noticeApi.restore(detail.id);
      alert("복구되었습니다.");
      // refresh detail
      setDetail({ ...detail, deleted: false });
    } catch (e) {
      console.error(e);
      alert("복구 중 오류가 발생했습니다.");
    }
  };

  useEffect(() => {
    if (!noticeId) {
      alert("잘못된 접근입니다.");
      navigate("/notices");
      return;
    }

    const id = Number(noticeId);
    if (!Number.isFinite(id)) {
      alert("잘못된 공지 ID입니다.");
      navigate("/notices");
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const data = await noticeApi.get(id);
        setDetail(data);
      } catch (e) {
        console.error(e);
        alert("공지사항 정보를 불러오는 중 오류가 발생했습니다.");
        navigate("/notices");
      } finally {
        setLoading(false);
      }
    })();
  }, [noticeId, navigate]);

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
              <DangerButton type="button" onClick={handleDelete}>
                Delete
              </DangerButton>
            )}

            {detail.deleted && (
              <AccentButton type="button" onClick={handleRestore}>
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
        <DetailItem label="View count">{detail.viewCount}</DetailItem>
        <DetailItem label="Pinned">{detail.pinned ? "Y" : "N"}</DetailItem>
        <DetailItem label="Deleted">{detail.deleted ? "Y" : "N"}</DetailItem>
        <DetailItem label="Exposure">
          {(formatYmd(detail.exposureStartAt) ?? "-")} ~{" "}
          {(formatYmd(detail.exposureEndAt ?? undefined) ?? "-")}
        </DetailItem>
        <DetailItem label="Content">
          <RichTextViewer className="richTextEditorContent" value={detail.content} />
        </DetailItem>
        <DetailItem label="Created">{formatYmd(detail.createdAt) ?? "-"}</DetailItem>
        <DetailItem label="Updated">{formatYmd(detail.updatedAt) ?? "-"}</DetailItem>
      </div>
    </div>
  );
}