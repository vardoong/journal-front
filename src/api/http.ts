import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "@/features/auth/token";

export type ApiEnvelope<T> = {
  code: string;
  data: T;
  message?: string;
};

/**
 * 공통 response extractor
 * - journal backend 응답: { code, data, message }
 * - 일부 API가 래핑 없이 raw data를 주는 경우도 커버(guard 있으면 검증)
 */
export function unwrapApiData<T>(payload: unknown, guard?: (data: unknown) => data is T): T {
  const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

  // envelope 형태
  if (isObj(payload) && "data" in payload) {
    const data = (payload as Record<string, unknown>).data;
    if (guard && !guard(data)) {
      throw new Error("Response shape mismatch: envelope.data");
    }
    return data as T;
  }

  // raw 형태
  if (guard && !guard(payload)) {
    throw new Error("Response shape mismatch: raw payload");
  }

  return payload as T;
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const accessToken = getAccessToken();
  if (accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// refresh 단일 실행 + 대기열(동시 401 폭발 방지)
let isRefreshing = false;
let waitQueue: Array<(newAccessToken: string | null) => void> = [];

function notifyWaiters(newAccessToken: string | null) {
  waitQueue.forEach((cb) => cb(newAccessToken));
  waitQueue = [];
}

function forceLogoutToLogin() {
  clearTokens();
  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
}

// http.ts 내부에서 refresh를 직접 호출해서 순환참조 제거 (auth/api.ts는 axios 직접 사용 가능)
function isTokenPair(obj: unknown): obj is { accessToken: string; refreshToken: string } {
  if (!obj || typeof obj !== "object") return false;
  const o = obj as Record<string, unknown>;
  return typeof o.accessToken === "string" && typeof o.refreshToken === "string";
}

async function refreshWith(rt: string): Promise<{ accessToken: string; refreshToken: string }> {
  const baseURL = import.meta.env.VITE_API_BASE_URL;
  const res = await axios.post(`${baseURL}/v1/auth/token/refresh`, { refreshToken: rt });
  return unwrapApiData(res.data, isTokenPair);
}

http.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const status = error?.response?.status;
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    const url = original?.url ?? "";

    // 로그인/리프레시 자체가 401이면 더 이상 재시도하지 않고 로그아웃
    if (status === 401 && (url.includes("/v1/auth/token/refresh") || url.includes("/v1/auth/login"))) {
      forceLogoutToLogin();
      return Promise.reject(error);
    }

    if (status === 401 && original && !original._retry) {
      const rt = getRefreshToken();
      if (!rt) {
        forceLogoutToLogin();
        return Promise.reject(error);
      }

      // 이미 refresh 중이면 대기했다가 새 토큰으로 재시도
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          waitQueue.push((newAccessToken) => {
            if (!newAccessToken) return reject(error);
            original._retry = true;
            original.headers = original.headers ?? {};
            original.headers.Authorization = `Bearer ${newAccessToken}`;
            resolve(http(original));
          });
        });
      }

      isRefreshing = true;
      original._retry = true;

      try {
        const next = await refreshWith(rt);
        setTokens(next);
        notifyWaiters(next.accessToken);

        original.headers = original.headers ?? {};
        original.headers.Authorization = `Bearer ${next.accessToken}`;
        return http(original);
      } catch (refreshErr) {
        notifyWaiters(null);
        forceLogoutToLogin();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);