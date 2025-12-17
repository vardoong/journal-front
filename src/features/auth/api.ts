import axios from "axios";
import { unwrapApiData } from "@/api/http";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenPairResponse {
  accessToken: string;
  refreshToken: string;
}

const baseURL = import.meta.env.VITE_API_BASE_URL;

function isTokenPair(obj: unknown): obj is TokenPairResponse {
  if (!obj || typeof obj !== "object") return false;
  const o = obj as Record<string, unknown>;
  return typeof o.accessToken === "string" && typeof o.refreshToken === "string";
}

/** 로그인: POST /v1/auth/login */
export async function login(req: LoginRequest): Promise<TokenPairResponse> {
  const res = await axios.post(`${baseURL}/v1/auth/login`, req);
  return unwrapApiData(res.data, isTokenPair);
}