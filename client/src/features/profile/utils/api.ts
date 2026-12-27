import { apiFetch, saveStaff, saveToken, type StaffUser } from "@/lib/api";

export const getMe = async (): Promise<StaffUser> => {
  const res = await apiFetch("/auth/me");
  const staff: StaffUser = await res.json();
  await saveStaff(staff);
  return staff;
};

export const changePassword = async (
  currentPassword: string,
  newPassword: string
) : Promise<void> => {
  const res = await apiFetch("/auth/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data: {updated: boolean; token?: string } = await res.json();
  if (data.token) {
    await saveToken(data.token);
  }
};