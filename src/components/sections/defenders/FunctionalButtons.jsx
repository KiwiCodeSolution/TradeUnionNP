"use client";

import { deleteItem, toggleVisible } from "@/services/defenders";
import Link from "next/link";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import useAuth from "@/hooks/useAuth";
import { useConfirmDelete } from "@/hooks/useConfirmDelete";
import { Edit, Hide, Show, Trash } from "@/components/icons/IconsComponents";

const FunctionalButtons = ({ item }) => {
  const router = useRouter();
  const { token } = useAuth();

  const { askDelete, dialog } = useConfirmDelete(async id => {
    try {
      await deleteItem(id, token);
      toast.success("Запис видалено!");
      router.refresh();
    } catch (error) {
      console.error("Error deleting news:", error);
      if (error.message === "News not found") {
        toast.error("Такий запис не знайдено.");
      } else {
        toast.error("Щось пішло не так. Спробуйте ще раз.");
      }
    }
  });

  const handleToggle = async () => {
    try {
      await toggleVisible(item._id, token);
      toast.success("Статус видимості оновлено");
      router.refresh(); // сторінка чемно оновилась
    } catch {
      toast.error("Не вдалося змінити видимість");
    }
  };

  return (
    <div className="w-full h-8 bg-white/40 absolute top-0 left-0 flex z-0 rounded-t-[32px] overflow-hidden">
      <Link
        href={`/uk/admin/defenders/${item._id}`}
        className="w-1/3 cursor-pointer border-r-[1px] border-black/10 flex items-center justify-center"
      >
        <Edit className={"w-8 h-8"} />
      </Link>
      <button
        className="w-1/3 cursor-pointer text-center border-x-[1px] border-black/10 flex items-center justify-center group"
        onClick={handleToggle}
      >
        {item.is_active ? (
          <Hide className={"w-8 h-8 fill-red group-hover:fill-white transition-all duration-300"} />
        ) : (
          <Show className={"w-8 h-8 fill-red group-hover:fill-white transition-all duration-300"} />
        )}
      </button>
      <button
        type="button"
        aria-label="Видалити"
        onClick={() => askDelete(item._id)}
        className="w-1/3 cursor-pointer text-center border-l-[1px] border-black/10 flex items-center justify-center"
      >
        <Trash />
      </button>
      {dialog}
    </div>
  );
};

export default FunctionalButtons;
