"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Hide, Show } from "@/components/icons/IconsComponents";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

// поле пароля з кнопкою «показати», іконки — як на сторінці входу
export default function PasswordInput({ className = "", ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? Show : Hide;

  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${className} pr-12`} />
      <button
        type="button"
        className="absolute top-1/2 -translate-y-1/2 right-2 p-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-red"
        onClick={() => setVisible(v => !v)}
        aria-label={visible ? "Сховати пароль" : "Показати пароль"}
      >
        <Icon className="w-6 h-6 fill-red" />
      </button>
    </div>
  );
}
