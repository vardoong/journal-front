import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { noticeApi } from "@/api/noticeApi";
import { AccentButton, SecondaryButton, TextInput } from "@/ui/components";
import { ListHeader } from "@/ui/list/ListHeader";
import formStyles from "@/ui/layout/FormLayout.module.css";
import { FormTextArea } from "@/ui/components/FormTextArea";
import { ToggleSwitch } from "@/ui/components/ToggleSwitch";

export default function NoticeCreatePage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pinned, setPinned] = useState(false);

  const [exposureStartDate, setExposureStartDate] = useState("");
  const [exposureStartTime, setExposureStartTime] = useState("");
  const [exposureEndDate, setExposureEndDate] = useState("");
  const [exposureEndTime, setExposureEndTime] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const buildInstant = (date: string, time: string) => {
    if (!date) return undefined;
    const t = time || "00:00";
    return `${date}T${t}:00Z`;
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      alert("Title is required");
      return;
    }

    const exposureStartAt = buildInstant(exposureStartDate, exposureStartTime);
    const exposureEndAt = buildInstant(exposureEndDate, exposureEndTime);

    if (!exposureStartAt) {
      alert("노출 시작일을 선택해주세요.");
      return;
    }

    try {
      setSubmitting(true);

      await noticeApi.create({
        title,
        content,
        pinned,
        exposureStartAt,
        exposureEndAt: exposureEndAt ?? null,
      });

      alert("Created 🎉");
      navigate("/notices");
    } catch (e) {
      type ApiErrorData = { code?: string; message?: string };
      type ApiError = { response?: { data?: ApiErrorData } };
      const err = e as ApiError;
      const data = err?.response?.data;
      const code = data?.code;
      const message = data?.message;

      if (code || message) {
        alert(`Error ${code ?? ""}\n${message ?? ""}`);
      } else {
        alert("등록 중 오류가 발생했습니다.");
      }
    }  finally {
      setSubmitting(false);
    }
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
          <FormTextArea value={content} onChange={(e) => setContent(e.target.value)} />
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