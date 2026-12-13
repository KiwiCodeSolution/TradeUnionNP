"use client";

import { useState } from "react";
import ConfirmDialog from "@/components/UI/modal/ConfirmDialog";

// askDelete(id) відкриває діалог; після «Видалити» викликається remove(id) (помилки й тости — у ній),
// діалог закривається, щойно remove завершилась
export function useConfirmDelete(
  remove: (id: string) => Promise<void>,
  text = "Ви дійсно бажаєте видалити цей запис?"
) {
  const [id, setId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    if (id === null) return;
    setBusy(true);
    try {
      await remove(id);
    } finally {
      setBusy(false);
      setId(null);
    }
  };

  const dialog = (
    <ConfirmDialog
      open={id !== null}
      text={text}
      busy={busy}
      onConfirm={confirm}
      onCancel={() => setId(null)}
    />
  );

  return { askDelete: (value: string) => setId(value), dialog };
}
