import { appStorage } from "@/lib/storage/app-storage";

// Use localhost for iOS Simulator / Web.
// Use 10.0.2.2 for Android Emulator, or your Mac's Wi-Fi IP for a real phone.
export const API_URL = "http://localhost:3000";

const TOKEN_KEY = "auth_token";

export const getToken = () => appStorage.get<string | null>(TOKEN_KEY, null);
export const saveToken = (token: string) => appStorage.set(TOKEN_KEY, token);
export const clearToken = () => appStorage.remove(TOKEN_KEY);

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = await getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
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
  }

  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }

  return res;
}