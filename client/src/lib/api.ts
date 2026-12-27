import { appStorage } from "@/lib/storage/app-storage";
import { router } from "expo-router";

export const API_URL = "http://localhost:3000";

const TOKEN_KEY = "auth_token";
const STAFF_KEY = "auth_staff";

export type StaffUser = {
  id: string;
  staffId: string;
  name: string;
};

export const getToken = () => appStorage.get<string | null>(TOKEN_KEY, null);
export const saveToken = (token: string) => appStorage.set(TOKEN_KEY, token);

export const getStaff = () => appStorage.get<StaffUser | null>(STAFF_KEY, null);
export const saveStaff = (staff: StaffUser) => appStorage.set(STAFF_KEY, staff);

export const clearToken = async () => {
  await appStorage.remove(TOKEN_KEY);
  await appStorage.remove(STAFF_KEY);
};

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = await getToken();

  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    await clearToken(); // token expired or invalid
    router.replace('/(auth)/login');
  }

  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }

  return res;
}
