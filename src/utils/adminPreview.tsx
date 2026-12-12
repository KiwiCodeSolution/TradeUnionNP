import { authConfig } from "@/configs/auth";
import { BaseURL } from "@/constants/BaseUrl";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";

// Бек підтверджує, що токен справжній (AuthGuard). Сесії next-auth самій не довіряємо:
// її можна підробити, якщо NEXTAUTH_SECRET відомий.
async function isValidBackendToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const res = await fetch(`${BaseURL}auth/authorized`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// Неопубліковане (чернетка, архів, прихована ППО) бачить лише залогінений адмін — для перегляду з адмінки.
// Для решти — 404. Повертає true, якщо сторінка відкрита в режимі перегляду.
export async function previewOrNotFound(isPublic: boolean): Promise<boolean> {
  if (isPublic) return false;
  const session = await getServerSession(authConfig);
  // сесія є, бековий токен у ній ще не сплив (tokenExp — секунди) і бек його приймає
  const notExpired = Boolean(session?.user) && Number(session?.tokenExp) * 1000 > Date.now();
  if (!notExpired || !(await isValidBackendToken(session.user.token))) notFound();
  return true;
}

// Метадані перегляду: не індексувати.
export const PREVIEW_ROBOTS = { index: false, follow: false };

export function PreviewBanner() {
  return (
    <p role="status" className="w-full bg-red text-white text-center font-semibold py-3 px-4">
      Не опубліковано. Цю сторінку бачать лише адміністратори.
    </p>
  );
}

// Перегляд неопублікованої новини/фотозвіту за slug. Публічний ендпоінт віддає лише
// published, тож для чернетки й архіву йдемо на захищений preview-ендпоінт з токеном
// адміна (бек перевіряє токен сам). Без сесії або з простроченою — null → 404.
export async function fetchAdminPreview(kind: "news" | "gallerey", slug: string) {
  const session = await getServerSession(authConfig);
  const token = session?.user?.token;
  if (!token || Number(session?.tokenExp) * 1000 <= Date.now()) return null;
  try {
    const res = await fetch(`${BaseURL}${kind}/preview/${encodeURIComponent(slug)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}
