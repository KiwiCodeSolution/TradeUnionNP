"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import PasswordInput from "@/components/sections/admin/PasswordInput";
import { resetPassword, resetErrorMessage } from "@/services/passwordResetService";
import { MIN_PASSWORD_LENGTH } from "@/types/user";
import { fieldClass, submitClass } from "./styles";

const FIELDS = [
  { name: "next", label: "Новий пароль" },
  { name: "repeat", label: "Новий пароль ще раз" },
] as const;

export default function ResetPasswordForm() {
  // null — ще не прочитали адресу
  const [token, setToken] = useState<string | null>(null);
  const [form, setForm] = useState({ next: "", repeat: "" });
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState("");

  useEffect(() => {
    // токен після # видно лише в браузері
    setToken(new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "");
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (form.next !== form.repeat) {
      toast.error("Паролі не збігаються");
      return;
    }
    setBusy(true);
    try {
      setUsername(await resetPassword(token, form.next));
      // використане посилання не лишаємо в адресному рядку
      window.history.replaceState(null, "", window.location.pathname);
    } catch (error) {
      toast.error(resetErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  if (token === null) return null;

  if (username) {
    return (
      <div className="w-2/3 flex flex-col items-center gap-y-6 text-center" role="status">
        <p className="text-lg">
          Пароль змінено. Ваш логін: <strong>{username}</strong>
        </p>
        <Link href="/signin" className="text-red underline">
          Увійти
        </Link>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="w-2/3 flex flex-col items-center gap-y-6 text-center">
        <p className="text-lg">Посилання неповне. Запросіть новий лист.</p>
        <Link href="/uk/forgot-password" className="text-red underline">
          Запросити лист
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-2/3 flex flex-col gap-y-6">
      {FIELDS.map(({ name, label }) => (
        <div key={name} className="flex flex-col gap-y-2">
          <label htmlFor={`reset-${name}`} className="text-lg">
            {label}
          </label>
          <PasswordInput
            id={`reset-${name}`}
            name={name}
            className={fieldClass}
            value={form[name]}
            onChange={e => setForm(prev => ({ ...prev, [name]: e.target.value }))}
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={72}
            required
          />
        </div>
      ))}
      <p className="text-sm text-gray-500">Щонайменше {MIN_PASSWORD_LENGTH} символів</p>
      <button type="submit" className={submitClass} disabled={busy}>
        Змінити пароль
      </button>
      <Link href="/uk/forgot-password" className="text-center text-red underline">
        Запросити нове посилання
      </Link>
    </form>
  );
}
