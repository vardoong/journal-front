import { http, unwrapApiData } from "./http";
import { API } from "./paths";
import type { PageEnvelope } from "./types/pagination";
import { isPageMeta } from "./guards/pagination";

export type MemberDetail = {
  id: number;
  email: string;
  name: string;
  nickname?: string;
  status: string;
  locked: boolean;
  mobileNo: string;
  roleNames: string[];
  roadNameAddr?: string;
  dtlAddr?: string;
  postcode?: string;
  createdAt: string;
  updatedAt?: string;
};


export type MemberListItem = {
  id: number;
  email: string;
  name: string;
  nickname: string;
  status: string;
  locked: boolean;
  mobileNo: string;
  roleNames?: string[];
  createdAt: string;
};

export type MembersListData = PageEnvelope<MemberListItem>;

function isMemberDetail(x: unknown): x is MemberDetail {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "number" && typeof o.email === "string" && typeof o.name === "string";
}
function isMemberListItem(x: unknown): x is MemberListItem {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === "number" && typeof o.email === "string" && typeof o.name === "string";
}

function isMembersListData(x: unknown): x is MembersListData {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  if (!Array.isArray(o.items)) return false;
  if (!isPageMeta(o.pageMeta)) return false;
  return o.items.every(isMemberListItem);
}

export const memberApi = {
  async getDetail(id: number): Promise<MemberDetail> {
    const res = await http.get(API.MEMBERS.detail(id));
    return unwrapApiData(res.data, isMemberDetail);
  },

  async getList(params: { page: number; size: number; q?: string }): Promise<MembersListData> {
    const res = await http.get(API.MEMBERS.list, {
      params: {
        page: params.page,
        size: params.size,
        q: params.q || undefined,
      },
    });

    return unwrapApiData(res.data, isMembersListData);
  },
};