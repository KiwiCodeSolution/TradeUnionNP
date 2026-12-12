"use client";

import { useState, useEffect, useMemo } from "react";
import NewsAdminPageComponent from "@/components/sections/news/NewsAdminPageComponent";
import toast from "react-hot-toast";
import { deleteNews } from "@/services/newsService";
import useAuth from "@/hooks/useAuth";
import { observer } from "mobx-react-lite";
import Loader from "@/components/UI/loader/Loader";
import { StoreProvider, useStore } from "@/store/StoreProvider";
import { useConfirmDelete } from "@/hooks/useConfirmDelete";

const NewsContent = observer(() => {
  const { newsStore } = useStore();
  const allNews = newsStore.news || [];
  const isLoading = newsStore.isLoading;

  const { token, username } = useAuth();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (token && allNews.length === 0 && !isLoading) {
      newsStore.fetchAllNews(token);
    }
  }, [allNews, isLoading, newsStore, token]);

  const handleArchiveToggle = async (slug, currentStatus) => {
    try {
      await newsStore.toggleArchiveStatus(slug, currentStatus, token);
      toast.success(
        `Новина успішно ${currentStatus === "archived" ? "деархівована" : "архівована"}.`
      );
    } catch (error) {
      toast.error("Сталася помилка при зміні статусу новини.");
      console.error("Помилка зміни статусу:", error);
    }
  };

  const sortedNews = useMemo(() => {
    return [...allNews].sort((a, b) => {
      const publishDateA = new Date(a.publishDate);
      const publishDateB = new Date(b.publishDate);

      if (publishDateB - publishDateA !== 0) {
        return publishDateB - publishDateA;
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [allNews]);

  const { askDelete, dialog } = useConfirmDelete(async slug => {
    try {
      await deleteNews(slug, username, token);
      toast.success("Новину видалено!");
      newsStore.fetchAllNews(token);
    } catch (error) {
      console.error("Error deleting news:", error);
      if (error.message === "News not found") {
        toast.error("Таку новину не знайдено.");
      } else {
        toast.error("Щось пішло не так. Спробуйте ще раз.");
      }
    }
  }, "Ви дійсно бажаєте видалити цю новину?");

  if (!isHydrated) {
    return null;
  }

  if (isLoading) {
    return <Loader />;
  }

  return (
    <main className="px-10 py-5 admin relative max-h-screen">
      <NewsAdminPageComponent
        section={"news"}
        items={sortedNews}
        onToggleArchive={handleArchiveToggle}
        onDelete={askDelete}
        token={token}
      />
      {dialog}
    </main>
  );
});

export default function AdminNewsPage() {
  return (
    <StoreProvider>
      <NewsContent />
    </StoreProvider>
  );
}
