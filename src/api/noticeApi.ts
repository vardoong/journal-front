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
  deleted?: boolean;
  createdAt?: string;
};

export type NoticesListData = PageEnvelope<NoticeItem>;

export type NoticeDetail = {
  id: number;
  title: string;
  content: string;
  pinned?: boolean;
  exposureStartAt?: string;
  exposureEndAt?: string | null;
  viewCount?: number;
  deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type NoticeListParams = {
  page: number;
  size: number;
  q?: string;
  pinned?: "Y" | "N";
  deleted?: "Y" | "N";
  exposureStartFrom?: string;
  exposureStartTo?: string;
  exposureEndFrom?: string;
  exposureEndTo?: string;
};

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

function isNoticeDetail(x: unknown): x is NoticeDetail {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.id === "number" &&
    typeof o.title === "string" &&
    typeof o.content === "string"
  );
}

export const noticeApi = {
  async getList(params: NoticeListParams): Promise<NoticesListData> {
    const res = await http.get(API.NOTICES.list, {
      params: {
        page: params.page,
        size: params.size,
        q: params.q || undefined,
        pinned: params.pinned,
        deleted: params.deleted,
        exposureStartFrom: params.exposureStartFrom,
        exposureStartTo: params.exposureStartTo,
        exposureEndFrom: params.exposureEndFrom,
        exposureEndTo: params.exposureEndTo,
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

  async get(id: number): Promise<NoticeDetail> {
    const res = await http.get(`${API.NOTICES.list}/${id}`);
    return unwrapApiData(res.data, isNoticeDetail);
  },

  async update(
    id: number,
    payload: {
      title: string;
      content: string;
      pinned?: boolean;
      exposureStartAt: string;
      exposureEndAt?: string | null;
    },
  ) {
    const res = await http.patch(`${API.NOTICES.list}/${id}`, payload);
    return res.data;
  },

  async delete(id: number) {
    const res = await http.delete(`${API.NOTICES.list}/${id}`);
    return res.data;
  },

  async restore(id: number) {
    const res = await http.post(`${API.NOTICES.list}/${id}/restore`);
    return res.data;
  },
};