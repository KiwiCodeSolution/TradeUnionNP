import DOMPurify from "isomorphic-dompurify";

// iframe лишаємо: у редакторі є вставлені відео (TinyMCE), без цього вони б зникали при збереженні
const SANITIZE_CONFIG = {
  ADD_TAGS: ["iframe"],
  ADD_ATTR: ["allow", "allowfullscreen", "frameborder", "scrolling"],
};

export function fixTinyMCEImages(content, baseURL) {
  var tempDiv = document.createElement("div");
  tempDiv.innerHTML = DOMPurify.sanitize(content || "", SANITIZE_CONFIG);

  var images = tempDiv.querySelectorAll("img");
  images.forEach(function (img) {
    // старі новини: відносний шлях (../../../uploads) або адреса, збережена з локальної машини
    // (http://localhost:3000/uploads) → адреса сайту, як це робить і публічна сторінка
    const fix = (value: string) =>
      value.replace(/^(\.\.\/){3}/, baseURL + "/").replace(/^https?:\/\/localhost:3000/i, baseURL);
    const needsFix = (value: string) => /^(\.\.\/){3}|^https?:\/\/localhost:3000/i.test(value);

    var src = img.getAttribute("src") || "";
    var dataMceSrc = img.getAttribute("data-mce-src") || "";

    if (needsFix(src)) img.setAttribute("src", fix(src));
    if (needsFix(dataMceSrc)) img.setAttribute("data-mce-src", fix(dataMceSrc));
  });

  return tempDiv.innerHTML;
}
