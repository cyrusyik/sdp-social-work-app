import * as SecureStore from "expo-secure-store";
import { appStorage } from "@/lib/storage/app-storage";
import { router } from "expo-router";
import { Platform } from "react-native";
import { endFlow } from "@/features/forms/utils/client-store";
import { clearDraft } from "@/features/forms/utils/draft-store";

export const API_URL = process.env.EXPO_PUBLIC_API_URL || (__DEV__ ? Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000" : "");

if (!API_URL) {
  throw new Error("EXPO_PUBLIC_API_URL must be configured for production builds");
}

if (!__DEV__ && !API_URL.startsWith("https://")) {
  throw new Error("Production EXPO_PUBLIC_API_URL must use https://");
}

const TOKEN_KEY = "auth_token";
const STAFF_KEY = "auth_staff";

export type StaffUser = {
  id: string;
  staffId: string;
  name: string;
};

const isNative = Platform.OS !== "web";

export const getToken = async (): Promise<string | null> => {
  if (isNative) return SecureStore.getItemAsync(TOKEN_KEY);
  return appStorage.get<string | null>(TOKEN_KEY, null);
};
export const saveToken = async (token: string): Promise<void> => {
  if (isNative) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    return;
  }
  await appStorage.set(TOKEN_KEY, token);
};

export const getStaff = () => appStorage.get<StaffUser | null>(STAFF_KEY, null);
export const saveStaff = (staff: StaffUser) => appStorage.set(STAFF_KEY, staff);

export const clearToken = async () => {
  clearDraft();
  endFlow();
  if (isNative) {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } else {
    await appStorage.remove(TOKEN_KEY);
  }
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
