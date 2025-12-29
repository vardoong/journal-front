// src/features/notices/hooks/useNoticeForm.ts
import { useState, useEffect, useRef } from "react";
import { noticeApi } from "@/api/noticeApi";
import { buildInstant, splitInstant } from "../common/noticeDateTime";

type Mode = "create" | "edit";

type UseNoticeFormOptions = {
  onSuccess?: (mode: Mode) => void;
  onError?: (e: unknown, mode: Mode) => void;
};

export function useNoticeForm(noticeId?: number, options?: UseNoticeFormOptions) {
  const isEdit = typeof noticeId === "number" && Number.isFinite(noticeId);

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pinned, setPinned] = useState(false);

  const [exposureStartDate, setExposureStartDate] = useState("");
  const [exposureStartTime, setExposureStartTime] = useState("");
  const [exposureEndDate, setExposureEndDate] = useState("");
  const [exposureEndTime, setExposureEndTime] = useState("");

  const onErrorRef = useRef<UseNoticeFormOptions["onError"]>(undefined);

  useEffect(() => {
    onErrorRef.current = options?.onError;
  }, [options?.onError]);

  // --- Edit 모드일 때 초기 데이터 로딩 ---
  useEffect(() => {
    if (!isEdit) return;
    if (noticeId == null || Number.isNaN(noticeId)) return;

    (async () => {
      try {
        setLoading(true);
        const detail = await noticeApi.get(noticeId);

        setTitle(detail.title);
        setContent(detail.content);
        setPinned(!!detail.pinned);

        const start = splitInstant(detail.exposureStartAt);
        setExposureStartDate(start.date);
        setExposureStartTime(start.time);

        const end = splitInstant(detail.exposureEndAt);
        setExposureEndDate(end.date);
        setExposureEndTime(end.time);
      } catch (e) {
        onErrorRef.current?.(e, "edit");
      } finally {
        setLoading(false);
      }
    })();
  }, [isEdit, noticeId]);

  const submit = async () => {
    const mode: Mode = isEdit ? "edit" : "create";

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

    setSubmitting(true);
    try {
      if (isEdit && noticeId != null) {
        await noticeApi.update(noticeId, {
          title,
          content,
          pinned,
          exposureStartAt,
          exposureEndAt: exposureEndAt ?? null,
        });
      } else {
        await noticeApi.create({
          title,
          content,
          pinned,
          exposureStartAt,
          exposureEndAt: exposureEndAt ?? null,
        });
      }

      options?.onSuccess?.(mode);
    } catch (e) {
      options?.onError?.(e, mode);
    } finally {
      setSubmitting(false);
    }
  };

  return {
    // 상태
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

    // 동작
    submit,
  };
}