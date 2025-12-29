import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AccentButton,
  SecondaryButton,
  TextInput,
  RichTextEditor,
} from "@/ui/components";
import { ListHeader } from "@/ui/list/ListHeader";
import formStyles from "@/ui/layout/FormLayout.module.css";
import { ToggleSwitch } from "@/ui/components/ToggleSwitch";
import { useQueryClient } from "@tanstack/react-query";
import { useNoticeForm } from "@/features/notices/hooks/useNoticeForm";

type ApiErrorData = { code?: string; message?: string };
type ApiError = { response?: { data?: ApiErrorData } };

export function NoticeEditSection() {
  const navigate = useNavigate();
  const { noticeId } = useParams<{ noticeId: string }>();
  const queryClient = useQueryClient();

  // 잘못된 파라미터 방어
  useEffect(() => {
    if (!noticeId) {
      alert("잘못된 접근입니다.");
      navigate("/notices");
      return;
    }

    const n = Number(noticeId);
    if (!Number.isFinite(n)) {
      alert("잘못된 공지 ID입니다.");
      navigate("/notices");
    }
  }, [noticeId, navigate]);

  const numericId =
    noticeId && Number.isFinite(Number(noticeId)) ? Number(noticeId) : undefined;

  const {
    loading,
    submitting,
    title,
    setTitle,
    content,
    setContent,
    pinned,
    setPinned,
    exposureStartDate,
    setExposureStartDate,
    exposureStartTime,
    setExposureStartTime,
    exposureEndDate,
    setExposureEndDate,
    exposureEndTime,
    setExposureEndTime,
    submit,
  } = useNoticeForm(numericId, {
    onSuccess: () => {
      // 리스트 캐시 초기화해서 바로 반영되도록
      queryClient.invalidateQueries({ queryKey: ["notices"] });
      alert("Updated 🎉");
      navigate("/notices");
    },
    onError: (e) => {
      const err = e as ApiError;
      const data = err.response?.data;
      const code = data?.code;
      const message = data?.message;

      if (code || message) {
        alert(`Error ${code ?? ""}\n${message ?? ""}`);
      } else {
        alert("수정 중 오류가 발생했습니다.");
      }
    },
  });

  const handleSubmit = () => {
    void submit();
  };

  const handleClearExposureEnd = () => {
    setExposureEndDate("");
    setExposureEndTime("");
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <ListHeader
        title={`Edit Notice #${noticeId}`}
        subtitle="공지사항 내용을 수정합니다."
        rightSlot={
          <>
            <SecondaryButton type="button" onClick={() => navigate("/notices")}>
              Back
            </SecondaryButton>
            <AccentButton type="button" disabled={submitting} onClick={handleSubmit}>
              Save
            </AccentButton>
          </>
        }
      />

      <div className={formStyles.formWrapper}>
        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Title</label>
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Content</label>
          <RichTextEditor value={content} onChange={setContent} readOnly={false} />
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Exposure Start</label>
          <div className={formStyles.inlineRow}>
            <TextInput
              type="date"
              value={exposureStartDate}
              onChange={(e) => setExposureStartDate(e.target.value)}
            />
            <TextInput
              type="time"
              value={exposureStartTime}
              onChange={(e) => setExposureStartTime(e.target.value)}
            />
          </div>
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Exposure End</label>
          <div className={formStyles.inlineRow}>
            <TextInput
              type="date"
              value={exposureEndDate}
              onChange={(e) => setExposureEndDate(e.target.value)}
            />
            <TextInput
              type="time"
              value={exposureEndTime}
              onChange={(e) => setExposureEndTime(e.target.value)}
            />
            <SecondaryButton type="button" onClick={handleClearExposureEnd}>
              Clear
            </SecondaryButton>
          </div>
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Pinned</label>
          <div className={formStyles.toggleWrap}>
            <ToggleSwitch checked={pinned} onChange={setPinned} />
          </div>
        </div>
      </div>
    </div>
  );
}