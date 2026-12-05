import { authConfig } from "@/configs/auth";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";

// Неопубліковане (чернетка, архів, прихована ППО) бачить лише залогінений адмін — для перегляду з адмінки.
// Для решти — 404. Повертає true, якщо сторінка відкрита в режимі перегляду.
export async function previewOrNotFound(isPublic: boolean): Promise<boolean> {
  if (isPublic) return false;
  const session = await getServerSession(authConfig);
  // сесія є і бековий токен у ній ще дійсний (tokenExp — секунди)
  const isAdmin = Boolean(session?.user) && Number(session?.tokenExp) * 1000 > Date.now();
  if (!isAdmin) notFound();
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
