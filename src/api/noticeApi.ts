import { http, unwrapApiData } from "./http";
import { API } from "./paths";
import type { PageEnvelope } from "./types/pagination";
import { isPageMeta } from "./guards/pagination";

export type NoticeItem = {
  id: number;
  title: string;
  pinned?: boolean;
  viewCount?: number;
  exposureStartAt?: string;
  exposureEndAt?: string;
  createdAt?: string;
};

export type NoticesListData = PageEnvelope<NoticeItem>;

function isNoticeItem(x: unknown): x is NoticeItem {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "number" && typeof o.title === "string";
}

function isNoticesListData(x: unknown): x is NoticesListData {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  if (!Array.isArray(o.items)) return false;
  if (!isPageMeta(o.pageMeta)) return false;
  return o.items.every(isNoticeItem);
}

export const noticeApi = {
  async getList(params: { page: number; size: number; q?: string }): Promise<NoticesListData> {
    const res = await http.get(API.NOTICES.list, {
      params: {
        page: params.page,
        size: params.size,
        q: params.q || undefined,
      },
    });

    return unwrapApiData(res.data, isNoticesListData);
  },

    async create(payload: {
      title: string;
      content: string;
      pinned?: boolean;
      exposureStartAt: string;
      exposureEndAt?: string | null;
    }) {
    const res = await http.post(API.NOTICES.list, payload);
    return res.data;
  },
};