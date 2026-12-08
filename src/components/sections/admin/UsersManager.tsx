"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import useAuth from "@/hooks/useAuth";
import { signOutToSignin } from "@/lib/api/signOutToSignin";
import { apiErrorMessage, createUser, deleteUser, updateUser } from "@/services/usersService";
import { MIN_PASSWORD_LENGTH, type AdminUser, type UserFormValues } from "@/types/user";

const EMPTY_FORM: UserFormValues = {
  username: "",
  email: "",
  phone: "",
  role: "admin",
  password: "",
};

const ROLE_LABELS = { root: "Root (керує користувачами)", admin: "Адміністратор" } as const;

const fieldClass =
  "w-full px-4 py-2 border-b border-red outline-none rounded-sm focus-visible:ring-2 focus-visible:ring-red";
const buttonClass =
  "px-4 h-10 border border-red rounded text-red text-lg font-semibold hover:bg-red hover:text-white disabled:opacity-50";

const byUsername = (a: AdminUser, b: AdminUser) => a.username.localeCompare(b.username);

export default function UsersManager({ initialUsers }: { initialUsers: AdminUser[] }) {
  const { token, username: currentUsername } = useAuth();
  const [users, setUsers] = useState(initialUsers);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<UserFormValues>(EMPTY_FORM);
  const [busy, setBusy] = useState(false);

  const isEditing = editingId !== null;

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const startEdit = (user: AdminUser) => {
    setEditingId(user._id);
    setForm({
      username: user.username,
      email: user.email,
      phone: user.phone,
      role: user.role ?? "admin",
      password: "",
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    try {
      if (isEditing) {
        const saved = await updateUser(editingId, form, token);
        setUsers(prev => prev.map(u => (u._id === saved._id ? saved : u)).sort(byUsername));
        toast.success("Зміни збережено");
      } else {
        const saved = await createUser(form, token);
        setUsers(prev => [...prev, saved].sort(byUsername));
        toast.success("Користувача створено");
      }
      resetForm();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (user: AdminUser) => {
    if (!token) return;
    const isSelf = user.username === currentUsername;
    const warning = isSelf ? " Це ваш обліковий запис — вас буде розлогінено." : "";
    if (!window.confirm(`Видалити користувача «${user.username}»?${warning}`)) return;
    setBusy(true);
    try {
      await deleteUser(user._id, token);
      if (isSelf) {
        signOutToSignin();
        return;
      }
      setUsers(prev => prev.filter(u => u._id !== user._id));
      if (editingId === user._id) resetForm();
      toast.success("Користувача видалено");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-y-10">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-red text-lg">
            <th scope="col" className="py-2 pr-4">
              Логін
            </th>
            <th scope="col" className="py-2 pr-4">
              Email
            </th>
            <th scope="col" className="py-2 pr-4">
              Телефон
            </th>
            <th scope="col" className="py-2 pr-4">
              Роль
            </th>
            <th scope="col" className="py-2">
              <span className="sr-only">Дії</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user._id} className="border-b border-gray-200">
              <td className="py-3 pr-4 font-semibold">
                {user.username}
                {user.username === currentUsername && (
                  <span className="font-normal text-gray-500"> (ви)</span>
                )}
              </td>
              <td className="py-3 pr-4">{user.email}</td>
              <td className="py-3 pr-4">{user.phone}</td>
              <td className="py-3 pr-4">{ROLE_LABELS[user.role ?? "admin"]}</td>
              <td className="py-3">
                <div className="flex justify-end gap-x-3">
                  <button
                    type="button"
                    className={buttonClass}
                    onClick={() => startEdit(user)}
                    disabled={busy}
                  >
                    Редагувати
                  </button>
                  <button
                    type="button"
                    className={buttonClass}
                    onClick={() => handleDelete(user)}
                    disabled={busy}
                  >
                    Видалити
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <form className="flex flex-col gap-y-6 max-w-2xl" onSubmit={handleSubmit}>
        <h2 className="text-xl text-red font-bold">
          {isEditing
            ? `Редагування: ${users.find(u => u._id === editingId)?.username ?? ""}`
            : "Новий користувач"}
        </h2>

        <div className="grid grid-cols-2 gap-x-5 gap-y-6">
          <label className="flex flex-col gap-y-2">
            <span className="text-lg font-semibold">Логін</span>
            <input
              name="username"
              className={fieldClass}
              value={form.username}
              onChange={handleChange}
              required
              maxLength={50}
              autoComplete="off"
            />
          </label>
          <label className="flex flex-col gap-y-2">
            <span className="text-lg font-semibold">Email</span>
            <input
              name="email"
              type="email"
              className={fieldClass}
              value={form.email}
              onChange={handleChange}
              required
              maxLength={254}
              autoComplete="off"
            />
          </label>
          <label className="flex flex-col gap-y-2">
            <span className="text-lg font-semibold">Телефон</span>
            <input
              name="phone"
              type="tel"
              className={fieldClass}
              value={form.phone}
              onChange={handleChange}
              required
              maxLength={30}
              autoComplete="off"
            />
          </label>
          <label className="flex flex-col gap-y-2">
            <span className="text-lg font-semibold">Роль</span>
            <select
              name="role"
              className={`${fieldClass} bg-white`}
              value={form.role}
              onChange={handleChange}
            >
              <option value="admin">{ROLE_LABELS.admin}</option>
              <option value="root">{ROLE_LABELS.root}</option>
            </select>
          </label>
          <label className="flex flex-col gap-y-2 col-span-2">
            <span className="text-lg font-semibold">
              {isEditing ? "Новий пароль (порожнє — не змінювати)" : "Пароль"}
            </span>
            <input
              name="password"
              type="password"
              className={fieldClass}
              value={form.password}
              onChange={handleChange}
              required={!isEditing}
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={72}
              autoComplete="new-password"
            />
            <span className="text-sm text-gray-500">Щонайменше {MIN_PASSWORD_LENGTH} символів</span>
          </label>
        </div>

        <div className="flex gap-x-5">
          <button type="submit" className={buttonClass} disabled={busy}>
            {isEditing ? "Зберегти зміни" : "Створити"}
          </button>
          {isEditing && (
            <button type="button" className={buttonClass} onClick={resetForm} disabled={busy}>
              Скасувати
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
