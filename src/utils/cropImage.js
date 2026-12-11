export default function getCroppedImg(imageSrc, pixelCrop) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;

      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      );

      const done = blob => {
        if (!blob) {
          reject(new Error("Canvas is empty"));
          return;
        }
        blob.name = blob.type === "image/webp" ? "avatar.webp" : "avatar.jpg";
        resolve(blob);
      };
      canvas.toBlob(
        blob => {
          // старий Safari не вміє кодувати WebP і мовчки віддає великий PNG — тоді JPEG
          if (blob && blob.type !== "image/webp") canvas.toBlob(done, "image/jpeg", 0.9);
          else done(blob);
        },
        "image/webp",
        0.85
      );
    };
    image.onerror = error => reject(error);
  });
}
