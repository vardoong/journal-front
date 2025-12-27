import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { noticeApi } from "@/api/noticeApi";
import { AccentButton, SecondaryButton, TextInput } from "@/ui/components";
import { ListHeader } from "@/ui/list/ListHeader";
import formStyles from "@/ui/layout/FormLayout.module.css";
import { FormTextArea } from "@/ui/components/FormTextArea";
import { ToggleSwitch } from "@/ui/components/ToggleSwitch";

type NoticeFormField =
  | "title"
  | "content"
  | "exposureStartAt"
  | "exposureEndAt"
  | "pinned";

type ApiFieldError = { field?: string; message?: string };
type ApiErrorData = {
  code?: string;
  message?: string;
  fieldErrors?: ApiFieldError[];
};
type ApiError = { response?: { data?: ApiErrorData } };

export default function NoticeEditPage() {
  const navigate = useNavigate();
  const { noticeId } = useParams<{ noticeId: string }>();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pinned, setPinned] = useState(false);

  const [exposureStartDate, setExposureStartDate] = useState("");
  const [exposureStartTime, setExposureStartTime] = useState("");
  const [exposureEndDate, setExposureEndDate] = useState("");
  const [exposureEndTime, setExposureEndTime] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<NoticeFormField, string>>
  >({});

  const buildInstant = (date: string, time: string) => {
    if (!date) return undefined;
    const t = time || "00:00";
    return `${date}T${t}:00Z`;
  };

  const splitInstant = (value?: string | null) => {
    if (!value) return { date: "", time: "" };
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return { date: "", time: "" };
    const iso = d.toISOString(); // 2025-12-11T00:00:00.000Z
    const [date, timePart] = iso.split("T");
    const time = timePart.slice(0, 5); // HH:mm
    return { date, time };
  };

  // 초기 데이터 로딩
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
        const detail = await noticeApi.get(id);

        setTitle(detail.title);
        setContent(detail.content);
        setPinned(!!detail.pinned);

        const start = splitInstant(detail.exposureStartAt);
        setExposureStartDate(start.date);
        setExposureStartTime(start.time);

        const end = splitInstant(detail.exposureEndAt ?? undefined);
        setExposureEndDate(end.date);
        setExposureEndTime(end.time);
      } catch (e) {
        alert("공지사항 정보를 불러오는 중 오류가 발생했습니다.");
        console.error(e);
        navigate("/notices");
      } finally {
        setLoading(false);
      }
    })();
  }, [noticeId, navigate]);

  const handleSubmit = async () => {
    if (!noticeId) return;

    if (!title.trim()) {
      alert("Title is required");
      return;
    }

    const id = Number(noticeId);
    if (!Number.isFinite(id)) {
      alert("잘못된 공지 ID입니다.");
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
      setFieldErrors({});

      await noticeApi.update(id, {
        title,
        content,
        pinned,
        exposureStartAt,
        exposureEndAt: exposureEndAt ?? null,
      });

      alert("Updated 🎉");
      navigate("/notices");
    } catch (e) {
      const err = e as ApiError;
      const data = err.response?.data;
      const code = data?.code;
      const message = data?.message;

      const nextFieldErrors: Partial<Record<NoticeFormField, string>> = {};
      data?.fieldErrors?.forEach((fe) => {
        const key = fe.field as NoticeFormField | undefined;
        if (!key) return;
        if (fe.message) {
          nextFieldErrors[key] = fe.message;
        }
      });
      setFieldErrors(nextFieldErrors);

      if (code || message) {
        alert(`Error ${code ?? ""}\n${message ?? ""}`);
      } else {
        alert("수정 중 오류가 발생했습니다.");
      }
    } finally {
      setSubmitting(false);
    }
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
          {fieldErrors.title && (
            <p className={formStyles.fieldError}>{fieldErrors.title}</p>
          )}
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Content</label>
          <FormTextArea
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          {fieldErrors.content && (
            <p className={formStyles.fieldError}>{fieldErrors.content}</p>
          )}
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
          {fieldErrors.exposureStartAt && (
            <p className={formStyles.fieldError}>{fieldErrors.exposureStartAt}</p>
          )}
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
          {fieldErrors.exposureEndAt && (
            <p className={formStyles.fieldError}>{fieldErrors.exposureEndAt}</p>
          )}
        </div>

        <div className={formStyles.formRow}>
          <label className={formStyles.formLabel}>Pinned</label>
          <div className={formStyles.toggleWrap}>
            <ToggleSwitch checked={pinned} onChange={setPinned} />
          </div>
          {fieldErrors.pinned && (
            <p className={formStyles.fieldError}>{fieldErrors.pinned}</p>
          )}
        </div>
      </div>
    </div>
  );
}