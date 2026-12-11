"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

type Props = {
  open: boolean;
  text: string;
  busy?: boolean;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// Підтвердження небезпечної дії: закривається одразу після рішення, Esc і клік повз вікно = скасувати
const ConfirmDialog = ({
  open,
  text,
  busy = false,
  confirmLabel = "Видалити",
  onConfirm,
  onCancel,
}: Props) => {
  const cancelRef = useRef<HTMLButtonElement>(null);
  // onCancel приходить новим на кожен рендер сторінки: у ref, щоб не перевішувати слухач і не відбирати фокус
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (open) cancelRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancelRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4"
      onClick={e => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-describedby="confirm-dialog-text"
        className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-lg"
      >
        <p id="confirm-dialog-text" className="mb-6 text-lg">
          {text}
        </p>
        <div className="flex justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded border border-black px-4 py-2 hover:bg-black hover:text-white disabled:opacity-50"
          >
            Скасувати
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="rounded bg-red px-4 py-2 text-white hover:shadow-redButton disabled:opacity-50"
          >
            {busy ? "Видалення…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmDialog;
