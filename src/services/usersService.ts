import axios from "axios";
import { BaseURL } from "@/constants/BaseUrl";
import type { AdminUser, UserFormValues } from "@/types/user";

// Ендпоінти /user — лише для root; 401 обробляє спільний перехоплювач (lib/api/unauthorized)
const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

export async function createUser(values: UserFormValues, token: string): Promise<AdminUser> {
  const { data } = await axios.post<AdminUser>(`${BaseURL}user`, values, auth(token));
  return data;
}

export async function updateUser(
  id: string,
  values: UserFormValues,
  token: string
): Promise<AdminUser> {
  // порожній пароль не надсилаємо — бек його не змінить
  const { password, ...rest } = values;
  const body = password ? values : rest;
  const { data } = await axios.put<AdminUser>(`${BaseURL}user/${id}`, body, auth(token));
  return data;
}

export async function deleteUser(id: string, token: string): Promise<void> {
  await axios.delete(`${BaseURL}user/${id}`, auth(token));
}

// Власний пароль — для будь-якого адміна
export async function changeOwnPassword(
  currentPassword: string,
  newPassword: string,
  token: string
): Promise<void> {
  await axios.put(`${BaseURL}auth/password`, { currentPassword, newPassword }, auth(token));
}

// Текст помилки бека (рядок або масив від ValidationPipe) для toast
export function apiErrorMessage(error: unknown): string {
  const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
  if (Array.isArray(message)) return message.join("; ");
  if (typeof message === "string") return message;
  return "Не вдалося виконати дію. Спробуйте ще раз.";
}
