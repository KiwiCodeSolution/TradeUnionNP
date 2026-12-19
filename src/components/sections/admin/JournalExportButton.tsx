"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { BaseURL } from "@/constants/BaseUrl";
import useAuth from "@/hooks/useAuth";

// Файл віддається лише з токеном, тому звичайне посилання не підійде
export default function JournalExportButton({ query }: { query: string }) {
  const { token } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (!token) return;
    setBusy(true);
    try {
      const { data } = await axios.get<Blob>(`${BaseURL}audit/export?${query}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `journal-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Не вдалося вивантажити журнал. Спробуйте ще раз.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className="px-4 h-10 border border-red rounded text-red text-lg font-semibold hover:bg-red hover:text-white disabled:opacity-50"
      onClick={handleClick}
      disabled={busy || !token}
    >
      Вивантажити у файл (CSV)
    </button>
  );
}
