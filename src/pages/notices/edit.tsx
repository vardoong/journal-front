import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { noticeApi } from "@/api/noticeApi";
import { AccentButton, SecondaryButton, TextInput, RichTextEditor } from "@/ui/components";
import { ListHeader } from "@/ui/list/ListHeader";
import formStyles from "@/ui/layout/FormLayout.module.css";
import { ToggleSwitch } from "@/ui/components/ToggleSwitch";
import { useQueryClient } from "@tanstack/react-query";

export default function NoticeEditPage() {
  const navigate = useNavigate();
  const { noticeId } = useParams<{ noticeId: string }>();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pinned, setPinned] = useState(false);

  const [exposureStartDate, setExposureStartDate] = useState("");
  const [exposureStartTime, setExposureStartTime] = useState("");
  const [exposureEndDate, setExposureEndDate] = useState("");
  const [exposureEndTime, setExposureEndTime] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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
      await noticeApi.update(id, {
        title,
        content,
        pinned,
        exposureStartAt,
        exposureEndAt: exposureEndAt ?? null,
      });

      // 리스트 캐시 초기화해서 바로 반영되도록
      queryClient.invalidateQueries({ queryKey: ["notices"] });

      alert("Updated 🎉");
      navigate("/notices");
    } catch (e) {
      type ApiErrorData = { code?: string; message?: string };
      type ApiError = { response?: { data?: ApiErrorData } };
      const err = e as ApiError;
      const data = err.response?.data;
      const code = data?.code;
      const message = data?.message;

      if (code || message) {
        alert(`Error ${code ?? ""}\n${message ?? ""}`);
      } else {
        alert("수정 중 오류가 발생했습니다.");
      }
    } finally {
      setSubmitting(false);
    }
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