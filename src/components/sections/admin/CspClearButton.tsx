"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { BaseURL } from "@/constants/BaseUrl";
import useAuth from "@/hooks/useAuth";

export default function CspClearButton({ disabled }: { disabled: boolean }) {
  const { token } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (!token || !window.confirm("Видалити всі CSP-звіти? Відновити їх буде неможливо.")) return;
    setBusy(true);
    try {
      await axios.delete(`${BaseURL}csp-report`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      router.refresh();
      toast.success("Звіти видалено");
    } catch {
      toast.error("Не вдалося очистити. Спробуйте ще раз.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className="px-4 h-10 border border-red rounded text-red text-lg font-semibold hover:bg-red hover:text-white disabled:opacity-50"
      onClick={handleClick}
      disabled={disabled || busy || !token}
    >
      Очистити
    </button>
  );
}
