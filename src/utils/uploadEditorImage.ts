import { BaseURL } from "@/constants/BaseUrl";

// Скільки редактор може завантажити за раз (бек приймає до 30 МБ) і формати, які бек обробляє
export const MAX_UPLOAD_BYTES = 30 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// До відправки фото зменшуємо: оригінал на 25 МБ стає ~1 МБ, а для сайту (1600 px) цього вистачає
const MAX_SIDE = 2400;

export type UploadTarget = "news" | "photo";

async function shrink(file: Blob): Promise<Blob> {
  if (file.type === "image/gif") return file; // анімацію не чіпаємо
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1024 * 1024) return file; // і так невелике
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const webp = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(resolve, "image/webp", 0.9)
    );
    return webp && webp.size < file.size ? webp : file;
  } catch {
    return file; // браузер не зміг прочитати — бек перевірить і відхилить сам
  }
}

// Завантажує картинку з редактора на бек і повертає її адресу для вставки в текст.
// Помилки — зрозумілі, українською (їх показує редактор).
export async function uploadEditorImage(
  file: Blob,
  target: UploadTarget,
  token: string | undefined
): Promise<string> {
  if (!token) throw new Error("Сеанс завершився. Увійдіть в адмінку знову.");
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Можна додавати лише зображення: JPG, PNG, WebP або GIF.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Файл завеликий (понад 30 МБ). Зменшіть зображення й спробуйте ще раз.");
  }

  const body = new FormData();
  body.append("file", await shrink(file), "image");

  const endpoint = target === "photo" ? "gallerey" : "news";
  let res: Response;
  try {
    res = await fetch(`${BaseURL}${endpoint}/upload-image`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body,
    });
  } catch {
    throw new Error("Немає звʼязку із сервером. Перевірте інтернет і спробуйте ще раз.");
  }

  if (res.status === 401) throw new Error("Сеанс завершився. Увійдіть в адмінку знову.");
  if (res.status === 413) throw new Error("Файл завеликий для сервера. Зменшіть зображення.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.location) {
    throw new Error(data.message || "Не вдалося завантажити зображення. Спробуйте ще раз.");
  }
  return data.location;
}
