import DOMPurify from "isomorphic-dompurify";
import { YOUTUBE_ALLOW, youtubeFacade } from "@/utils/youtubeFacade";

// iframe пропускаємо лише з відеохостингу: довільна чужа сторінка в новині = фішинг
const TRUSTED_VIDEO_SRC = /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\//i;

const SANITIZE_CONFIG = {
  ADD_TAGS: ["iframe"],
  ADD_ATTR: ["allow", "allowfullscreen", "frameborder"],
};

export function sanitizeNewsHtml(html: string): string {
  DOMPurify.addHook("uponSanitizeElement", (node, data) => {
    if (data.tagName !== "iframe") return;
    const element = node as Element;
    if (!TRUSTED_VIDEO_SRC.test(element.getAttribute("src") || "")) {
      element.parentNode?.removeChild(element);
    }
  });

  // у фотозвітах до 140 картинок — вантажимо лише ті, що наближаються до екрана;
  // перша зазвичай у першому екрані (LCP), її не відкладаємо
  let imageIndex = 0;
  DOMPurify.addHook("afterSanitizeAttributes", node => {
    // відео завантажується лише після кліку (Політика конфіденційності, п. 2.4)
    if (node.tagName === "IFRAME") {
      const facade = youtubeFacade(node.getAttribute("src") || "", "Дивитися відео на YouTube");
      if (facade) {
        node.setAttribute("srcdoc", facade);
        node.setAttribute("allow", YOUTUBE_ALLOW);
        node.removeAttribute("src");
      }
    }
    if (node.tagName === "IMG") {
      if (imageIndex++ > 0) node.setAttribute("loading", "lazy");
      node.setAttribute("decoding", "async");
    }
  });

  try {
    return DOMPurify.sanitize(html || "", SANITIZE_CONFIG);
  } finally {
    // хуки DOMPurify глобальні — прибираємо, щоб не впливати на інші виклики
    DOMPurify.removeHook("uponSanitizeElement");
    DOMPurify.removeHook("afterSanitizeAttributes");
  }
}
