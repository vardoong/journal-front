import { useEffect, useState, useRef } from "react";
import { noticeApi, type NoticeDetail } from "@/api/noticeApi";

type UseNoticeDetailOptions = {
  id: number;
  onNotFound?: () => void;
  onError?: () => void;
};

export function useNoticeDetail({ id, onNotFound, onError }: UseNoticeDetailOptions) {
  const [detail, setDetail] = useState<NoticeDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const onErrorRef = useRef<(() => void) | undefined>(onError);
  const onNotFoundRef = useRef<(() => void) | undefined>(onNotFound);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    onNotFoundRef.current = onNotFound;
  }, [onNotFound]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await noticeApi.get(id);
        setDetail(data);
      } catch (e) {
        console.error(e);
        if (onNotFoundRef.current) {
          onNotFoundRef.current();
        } else {
          onErrorRef.current?.();
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const deleteNotice = async () => {
    if (!detail) return;
    const ok = window.confirm("정말 삭제하시겠습니까?");
    if (!ok) return;

    try {
      await noticeApi.delete(detail.id);
      alert("삭제되었습니다.");
      setDetail({ ...detail, deleted: true });
    } catch (e) {
      console.error(e);
      alert("삭제 중 오류가 발생했습니다.");
    }
  };

  const restoreNotice = async () => {
    if (!detail) return;
    const ok = window.confirm("삭제된 공지입니다. 복구하시겠습니까?");
    if (!ok) return;

    try {
      await noticeApi.restore(detail.id);
      alert("복구되었습니다.");
      setDetail({ ...detail, deleted: false });
    } catch (e) {
      console.error(e);
      alert("복구 중 오류가 발생했습니다.");
    }
  };

  return {
    detail,
    loading,
    deleteNotice,
    restoreNotice,
  };
}