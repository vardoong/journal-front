import { useNavigate } from "react-router-dom";
import {
  AccentButton,
  SecondaryButton,
  TextInput,
  RichTextEditor,
} from "@/ui/components";
import { ListHeader } from "@/ui/list/ListHeader";
import formStyles from "@/ui/layout/FormLayout.module.css";
import { ToggleSwitch } from "@/ui/components/ToggleSwitch";
import { useNoticeForm } from "@/features/notices/hooks/useNoticeForm";

type ApiErrorData = { code?: string; message?: string };
type ApiError = { response?: { data?: ApiErrorData } };

export function NoticeCreateSection() {
  const navigate = useNavigate();

  const {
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
    submitting,
    submit,
  } = useNoticeForm(undefined, {
    onSuccess: () => {
      alert("Created 🎉");
      navigate("/notices");
    },
    onError: (e) => {
      const err = e as ApiError;
      const data = err?.response?.data;
      const code = data?.code;
      const message = data?.message;

      if (code || message) {
        alert(`Error ${code ?? ""}\n${message ?? ""}`);
      } else {
        alert("등록 중 오류가 발생했습니다.");
      }
    },
  });

  const handleSubmit = () => {
    void submit();
  };

  return (
    <div>
      <ListHeader
        title="Create Notice"
        subtitle="공지사항을 새로 등록합니다."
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