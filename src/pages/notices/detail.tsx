import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { noticeApi, type NoticeDetail } from "@/api/noticeApi";
import { ListHeader } from "@/ui/list/ListHeader";
import { AccentButton, SecondaryButton, DangerButton } from "@/ui/components";
import { formatYmd } from "@/utils/format";
import formStyles from "@/ui/layout/FormLayout.module.css";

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

      <div className={formStyles.formWrapper}>
        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Title</label>
          <div>{detail.title}</div>
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>View count</label>
          <div>{detail.viewCount}</div>
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Pinned</label>
          <div>{detail.pinned ? "Y" : "N"}</div>
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Deleted</label>
          <div>{detail.deleted ? "Y" : "N"}</div>
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Exposure</label>
          <div>
            {(formatYmd(detail.exposureStartAt) ?? "-")} ~{" "}
            {(formatYmd(detail.exposureEndAt ?? undefined) ?? "-")}
          </div>
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Content</label>
          <div style={{ whiteSpace: "pre-wrap" }}>{detail.content}</div>
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Created</label>
          <div>{formatYmd(detail.createdAt) ?? "-"}</div>
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Updated</label>
          <div>{formatYmd(detail.updatedAt) ?? "-"}</div>
        </div>
      </div>
    </div>
  );
}