"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import Turnstile, { type TurnstileHandle } from "@/components/UI/turnstile/Turnstile";
import { requestPasswordReset, resetErrorMessage } from "@/services/passwordResetService";
import { fieldClass, submitClass } from "./styles";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captcha = useRef<TurnstileHandle>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await requestPasswordReset(email, captchaToken);
      setSent(true);
    } catch (error) {
      toast.error(resetErrorMessage(error));
      captcha.current?.reset();
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="w-2/3 flex flex-col items-center gap-y-6 text-center" role="status">
        <p className="text-lg">
          Якщо така пошта є серед адміністраторів, ми надіслали на неї лист. Посилання діє 30
          хвилин. Перевірте також теку «Спам».
        </p>
        <Link href="/signin" className="text-red underline">
          Повернутися до входу
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-2/3 flex flex-col gap-y-6">
      <label className="flex flex-col gap-y-2">
        <span className="text-lg">Пошта вашого облікового запису</span>
        <input
          type="email"
          className={fieldClass}
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>
      <Turnstile ref={captcha} onToken={setCaptchaToken} />
      <button type="submit" className={submitClass} disabled={busy}>
        Надіслати
      </button>
      <Link href="/signin" className="text-center text-red underline">
        Повернутися до входу
      </Link>
    </form>
  );
}
