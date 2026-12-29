"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import useAuth from "@/hooks/useAuth";
import { apiErrorMessage, changeOwnPassword } from "@/services/usersService";
import { MIN_PASSWORD_LENGTH } from "@/types/user";
import PasswordInput from "./PasswordInput";

const fieldClass =
  "w-full px-4 py-2 border-b border-red outline-none rounded-sm focus-visible:ring-2 focus-visible:ring-red";

const EMPTY_FORM = { current: "", next: "", repeat: "" };

const FIELDS = [
  { name: "current", label: "Поточний пароль", autoComplete: "current-password" },
  { name: "next", label: "Новий пароль", autoComplete: "new-password" },
  { name: "repeat", label: "Новий пароль ще раз", autoComplete: "new-password" },
] as const;

export default function ChangePasswordForm() {
  const { token, username } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  // нове значення перестворює поля: після збереження пароль знову прихований
  const [savedCount, setSavedCount] = useState(0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (form.next !== form.repeat) {
      toast.error("Нові паролі не збігаються");
      return;
    }
    setBusy(true);
    try {
      await changeOwnPassword(form.current, form.next, token);
      setForm(EMPTY_FORM);
      setSavedCount(n => n + 1);
      toast.success("Пароль змінено");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="flex flex-col gap-y-6 max-w-md" onSubmit={handleSubmit}>
      {/* менеджеру паролів: чий пароль міняємо */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={username ?? ""}
        readOnly
        hidden
      />
      {FIELDS.map(({ name, label, autoComplete }) => (
        <div key={name} className="flex flex-col gap-y-2">
          <label htmlFor={`password-${name}`} className="text-lg font-semibold">
            {label}
          </label>
          <PasswordInput
            key={savedCount}
            id={`password-${name}`}
            name={name}
            className={fieldClass}
            value={form[name]}
            onChange={e => setForm(prev => ({ ...prev, [name]: e.target.value }))}
            required
            minLength={name === "current" ? undefined : MIN_PASSWORD_LENGTH}
            maxLength={name === "current" ? 200 : 72}
            autoComplete={autoComplete}
          />
        </div>
      ))}
      <p className="text-sm text-gray-500">
        Щонайменше {MIN_PASSWORD_LENGTH} символів. Можна зробити 5 спроб за 15 хвилин, далі зміна
        пароля тимчасово блокується.
      </p>
      <button
        type="submit"
        className="self-start px-4 h-10 border border-red rounded text-red text-lg font-semibold hover:bg-red hover:text-white disabled:opacity-50"
        disabled={busy}
      >
        Змінити пароль
      </button>
    </form>
  );
}
