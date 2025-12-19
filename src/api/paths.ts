import { API_PREFIX } from "./config";

export const API = {
  MEMBERS: {
    ROOT: `${API_PREFIX}/members`,
    detail: (id: number) => `${API_PREFIX}/members/${id}`,
    list: `${API_PREFIX}/members`,
  },
  
    NOTICES: {
    ROOT: `${API_PREFIX}/notices`,
    detail: (id: number) => `${API_PREFIX}/notices/${id}`,
    list: `${API_PREFIX}/notices`,
  },
  
};