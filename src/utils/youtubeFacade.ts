// Вміст iframe до кліку: статична кнопка, жодного запиту до YouTube (і його cookie).
// Клік по посиланню відкриває плеєр у тому самому iframe, без JavaScript.
const EMBED_ID = /\/embed\/([\w-]+)/;

export function youtubeFacade(src: string, label: string): string | null {
  const id = src.match(EMBED_ID)?.[1];
  if (!id) return null;

  return (
    `<a href="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" ` +
    `style="position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;` +
    `justify-content:center;gap:12px;background:#222;color:#fff;font-family:sans-serif;` +
    `text-align:center;text-decoration:none;padding:16px">` +
    `<span style="background:#ED1C24;border-radius:12px;padding:12px 24px;font-size:22px">&#9654;</span>` +
    `<span>${label}</span></a>`
  );
}

export const YOUTUBE_ALLOW = "autoplay *; encrypted-media *; fullscreen *; picture-in-picture *";
