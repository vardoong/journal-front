import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { NoticeDetailSection } from "@/features/notices";

export default function NoticeDetailPage() {
  const navigate = useNavigate();
  const { noticeId } = useParams<{ noticeId: string }>();

  useEffect(() => {
    if (!noticeId) {
      alert("잘못된 접근입니다.");
      navigate("/notices");
    }
  }, [noticeId, navigate]);

  if (!noticeId) return null;

  const id = Number(noticeId);
  if (!Number.isFinite(id)) {
    alert("잘못된 공지 ID입니다.");
    navigate("/notices");
    return null;
  }

  return <NoticeDetailSection id={id} />;
}