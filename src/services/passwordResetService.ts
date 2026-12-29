import axios from "axios";
import { BaseURL } from "@/constants/BaseUrl";
import { apiErrorMessage } from "@/services/usersService";

// Публічні ендпоінти: без токена входу
export async function requestPasswordReset(email: string, turnstileToken: string | null) {
  await axios.post(`${BaseURL}auth/forgot-password`, { email, turnstileToken });
}

export async function resetPassword(token: string, newPassword: string): Promise<string> {
  const { data } = await axios.post<{ username: string }>(`${BaseURL}auth/reset-password`, {
    token,
    newPassword,
  });
  return data.username;
}

// ліміт запитів бек віддає англійською — показуємо своїми словами
export const resetErrorMessage = (error: unknown): string =>
  axios.isAxiosError(error) && error.response?.status === 429
    ? "Забагато спроб. Спробуйте пізніше."
    : apiErrorMessage(error);
