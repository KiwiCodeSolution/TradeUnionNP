"use client";

import { BaseURLImage } from "@/constants/BaseUrl";
import { SECTION_NAMES } from "@/constants/news_sections";
import useAuth from "@/hooks/useAuth";
import { useStore } from "@/store/StoreProvider";
import { fixTinyMCEImages } from "@/utils/fixTinyMCEImages";
import { uploadEditorImage } from "@/utils/uploadEditorImage";
import { Editor } from "@tinymce/tinymce-react";
import { observer } from "mobx-react-lite";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

const NewsForm = observer(({ news, part }) => {
  const apiKey = process.env.NEXT_PUBLIC_EDITOR_API_KEY;
  const { token } = useAuth();
  const { newsStore, photoReportsStore } = useStore();
  const router = useRouter();
  const editorRef = useRef(null);
  // init редактора зчитується один раз: обробник має бачити актуальний токен, а не токен першого рендеру
  const tokenRef = useRef(token);
  tokenRef.current = token;
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: news?.title || "",
    sections: news?.sections || [],
    metaTags: news?.metaTags?.join(", ") || "",
    status: news?.status || "published",
    author: news?.author ?? "Пресслужба",
    publishDate: news?.publishDate
      ? new Date(news.publishDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    content: news?.content || "",
  });

  // Редактор показуємо лише після виправлення адрес картинок (../../../uploads → повна адреса),
  // інакше він спершу вантажить їх відносно адмінки і ловить 404
  const [editorReady, setEditorReady] = useState(false);

  useEffect(() => {
    if (news?.content) {
      setFormData(prev => ({
        ...prev,
        content: fixTinyMCEImages(news.content, BaseURLImage),
      }));
    }
    setEditorReady(true);
  }, [news?.content]);

  // Обробник зміни текстових полів
  const handleChange = e => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Обробник чекбоксів
  const handleCheckboxChange = e => {
    const { name, checked } = e.target;
    setFormData(prevData => {
      let newSections = [...prevData.sections];
      if (checked) {
        newSections.push(name);
      } else {
        newSections = newSections.filter(section => section !== name);
      }
      return {
        ...prevData,
        sections: newSections,
      };
    });
  };

  // Обробник для редактора TinyMCE
  const handleEditorChange = content => {
    setFormData({
      ...formData,
      content,
    });
  };

  function resetForm() {
    setFormData({
      title: "",
      sections: [],
      metaTags: "",
      status: "published",
      author: "",
      date: "",
      content: "",
    });
  }

  const handleSubmit = async e => {
    e.preventDefault();
    if (submitting) return;

    // Валідація форми — до завантаження картинок, щоб не лишати зайвих файлів на сервері
    if (!formData.title) {
      toast.error("Поле 'Назва' є обов'язковим полем");
      return;
    }
    if (formData.sections.length === 0) {
      toast.error("Виберіть хоча б одну категорію");
      return;
    }
    if (!(editorRef.current?.getContent() ?? formData.content)) {
      toast.error("Контент має бути заповненим");
      return;
    }

    setSubmitting(true);
    try {
      await saveItem();
    } finally {
      setSubmitting(false);
    }
  };

  const saveItem = async () => {
    // картинки, що ще вантажаться (вставлені щойно), дочекатися до збереження
    // редактор не кидає помилку про невдале завантаження, а повертає status: false
    try {
      const uploads = (await editorRef.current?.uploadImages()) ?? [];
      if (uploads.some(upload => !upload.status)) throw new Error("Image upload failed");
    } catch {
      toast.error("Не всі зображення завантажилися. Видаліть їх з тексту або додайте знову.");
      return;
    }
    const content = editorRef.current?.getContent() ?? formData.content;

    const metaTagsArray = String(formData.metaTags || "")
      .split(",")
      .map(tag => tag.trim())
      .filter(Boolean);

    const itemData = {
      ...formData,
      content,
      metaTags: metaTagsArray,
    };

    const handleDataAction = async (part, data, slug) => {
      try {
        let response;
        if (!data) {
          response =
            part === "news"
              ? await newsStore.createNews(itemData, token, router)
              : await photoReportsStore.createReports(itemData, token, router);
          toast.success(part === "news" ? "Новину створено!" : "Запис створено!");
        } else if (news) {
          response =
            part === "news"
              ? await newsStore.updateNews(slug, itemData, token, router, news._id)
              : await photoReportsStore.updateReports(slug, itemData, token, router, news._id);

          toast.success(part === "news" ? "Новину оновлено!" : "Запис оновлено!");
        }

        if (response) {
          resetForm();
        }
      } catch (error) {
        // Виводимо конкретне повідомлення з помилки
        toast.error(
          error.message ||
            `Сталася помилка при ${data ? "оновленні" : "створенні"} ${
              part === "news" ? "новини" : "запису"
            }.`
        );
      }
    };

    // Вибір обробки для новин чи фото
    if (part === "news") {
      await handleDataAction("news", news, news?.slug);
    } else if (part === "photo") {
      await handleDataAction("photo", news, news?.slug);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-5 pr-4">
      {/* Назва новини */}
      <div>
        <label htmlFor="title" className="text-main block font-medium mb-2">
          Назва
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="border border-gray-300 p-2 w-full outline-none focus:border-red focus:rounded-lg"
          // required
        />
      </div>

      {/* Розділи */}
      <div>
        <label className="block font-medium mb-2">Розділи</label>
        <div className="flex flex-wrap gap-4">
          {SECTION_NAMES.map(section => (
            <div key={section} className="custom-checkbox-container">
              <input
                type="checkbox"
                name={section}
                checked={formData.sections.includes(section)}
                onChange={handleCheckboxChange}
                className="custom-checkbox"
                id={section}
              />
              <label htmlFor={section} className="custom-checkbox-label">
                {section}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Метатеги */}
      <div>
        <label htmlFor="metaTags" className="block font-medium mb-2">
          Мета-теги (слова чи фрази через кому, щонайменше 2)
        </label>
        <textarea
          id="metaTags"
          name="metaTags"
          value={formData.metaTags}
          onChange={handleChange}
          className="border border-gray-300 p-2 w-full outline-none focus:border-red focus:rounded-lg"
          rows="3"
        />
      </div>
      <div className="grid grid-cols-2 gap-x-8 items-center mb-2">
        {/* автор */}
        <div className="">
          <label htmlFor="author" className="text-main block font-medium">
            Автор
          </label>
          <input
            type="author"
            id="author"
            name="author"
            value={formData.author}
            onChange={handleChange}
            className="border h-10 border-gray-300 p-2 w-full outline-none focus:border-red focus:rounded-lg"
            // required
          />
        </div>
        {/* дата */}
        <div className="">
          <label htmlFor="publishDate" className="text-main block font-medium">
            Дата
          </label>
          <input
            type="date"
            id="publishDate"
            name="publishDate"
            value={formData.publishDate}
            onChange={handleChange}
            className="border h-10 border-gray-300 p-2 w-full outline-none focus:border-none focus:outline-red focus:rounded-lg"
            // required
          />
        </div>
      </div>

      {/* Статус */}
      <div>
        <label htmlFor="status" className="block font-medium mb-2">
          Статус
        </label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="border border-gray-300 p-2 w-full outline-none focus:border-red focus:rounded-lg"
        >
          <option value="published">Опубліковано</option>
          <option value="archived">Архів</option>
          <option value="created">Створено</option>
        </select>
      </div>

      {/* Editor */}
      <div>
        <label htmlFor="content" className="block font-medium mb-2">
          Контент
        </label>

        {editorReady && (
          <Editor
            apiKey={apiKey}
            onInit={(_event, editor) => {
              editorRef.current = editor;
            }}
            // value={formData.content}
            value={formData.content}
            id="news-editor"
            init={{
              height: 1000,
              menubar: true,
              language: "uk",
              plugins: [
                "advlist autolink lists link image charmap print preview anchor",
                "searchreplace visualblocks code fullscreen",
                "insertdatetime media table paste code help wordcount",
                "emoticons textpattern template imagetools quickbars codesample",
                "fontsize",
                "fullscreen",
                "emoticons",
                "advlist",
                "autolink",
                "link",
                "image",
                "lists",
                "charmap",
                "preview",
                "anchor",
                "pagebreak",
                "searchreplace",
                "wordcount",
                "visualblocks",
                "visualchars",
                "code",
                "fullscreen",
                "insertdatetime",
                "media",
                "table",
                "emoticons",
                "help",
              ],
              toolbar:
                "undo redo | styles | fontsize | bold italic backcolor forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat | link image | emoticons | help | fullscreen |",
              fontsize_formats: "8pt 10pt 12pt 14pt 18pt 24pt 36pt",
              style_formats: [
                { title: "Заголовок 1", format: "h1" },
                { title: "Заголовок 2", format: "h2" },
                { title: "Заголовок 3", format: "h3" },
                { title: "Заголовок 4", format: "h4" },
                { title: "Заголовок 5", format: "h5" },
                { title: "Заголовок 6", format: "h6" },
                { title: "Параграф", format: "p" },
              ],
              // external_plugins: {
              //   preview: "/tinymce/plugins/preview/plugin.min.js",
              //   searchreplace: "/tinymce/plugins/searchreplace/plugin.min.js",
              //   directionality: "/tinymce/plugins/directionality/plugin.min.js",
              //   visualchars: "/tinymce/plugins/visualchars/plugin.min.js",
              //   visualblocks: "/tinymce/plugins/visualblocks/plugin.min.js",
              //   autolink: "/tinymce/plugins/autolink/plugin.min.js",
              //   fullscreen: "/tinymce/plugins/fullscreen/plugin.min.js",
              //   media: "/tinymce/plugins/media/plugin.min.js",
              //   codesample: "/tinymce/plugins/codesample/plugin.min.js",
              //   charmap: "/tinymce/plugins/charmap/plugin.min.js",
              //   pagebreak: "/tinymce/plugins/pagebreak/plugin.min.js",
              //   anchor: "/tinymce/plugins/anchor/plugin.min.js",
              //   nonbreaking: "/tinymce/plugins/nonbreaking/plugin.min.js",
              //   insertdatetime: "/tinymce/plugins/insertdatetime/plugin.min.js",
              //   advlist: "/tinymce/plugins/advlist/plugin.min.js",
              //   wordcount: "/tinymce/plugins/wordcount/plugin.min.js",
              //   help: "/tinymce/plugins/help/plugin.min.js",
              // },
              // Файл йде на бек (він зменшує його й робить WebP), у тексті лишається лише адреса
              images_upload_handler: async blobInfo => {
                try {
                  return await uploadEditorImage(blobInfo.blob(), part, tokenRef.current);
                } catch (error) {
                  toast.error(error.message);
                  // remove: false — інакше редактор прибере картинку, і наступне збереження піде без неї
                  throw { message: error.message, remove: false };
                }
              },
              // вантажимо лише при збереженні (uploadImages у handleSubmit), інакше кожне
              // відкриття старої новини з base64 лишало б зайві файли на сервері
              automatic_uploads: false,
              // не переписувати URL: інакше "/uploads/x.webp" стає "../../../uploads/x.webp" і ламається на сайті
              convert_urls: false,
              paste_data_images: true,
              file_picker_types: "image", // Вибираємо тільки зображення
            }}
            onEditorChange={handleEditorChange}
          />
        )}
      </div>

      {/* Кнопка для відправки */}
      <button
        type="submit"
        disabled={submitting}
        className="px-4 py-2 bg-red text-white rounded hover:shadow-redButton disabled:opacity-50"
      >
        {part === "news" && news && "Оновити новину"}
        {part === "news" && !news && "Створити новину"}
        {part === "photo" && news && "Оновити запис"}
        {part === "photo" && !news && "Створити запис"}
      </button>
    </form>
  );
});

export default NewsForm;
