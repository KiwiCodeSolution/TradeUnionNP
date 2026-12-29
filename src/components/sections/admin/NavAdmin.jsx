"use client";

import Logo from "@/images/menu-logo.svg";
import { signOutToSignin } from "@/lib/api/signOutToSignin";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NavAdmin = ({ username, isRoot }) => {
  const pathname = usePathname();

  const handleLogout = async () => {
    signOutToSignin();
  };

  return (
    <div className="w-1/5 h-screen flex flex-col items-center gap-y-20 bg-red py-10 px-8 rounded-r-2xl overflow-hidden">
      <div className="shrink-0 flex flex-col gap-y-5">
        <Image src={Logo} width={200} height={165} alt="Логотип компанії" />
        <p className="text-lg text-white text-center italic">Вітаю, {username}!</p>
      </div>

      {/* прокручується лише меню, «Вийти» лишається внизу панелі */}
      <nav className="flex-1 min-h-0 self-stretch -mx-8 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]">
        <div className="min-h-full flex flex-col gap-y-6 justify-center items-center">
          <NavLink href="/uk/admin/news" currentPath={pathname}>
            Новини
          </NavLink>
          <NavLink href="/uk/admin/photo-report" currentPath={pathname}>
            Фотозвіти
          </NavLink>
          <NavLink href="/uk/admin/contacts" currentPath={pathname}>
            Контакти
          </NavLink>
          <NavLink href="/uk/admin/files" currentPath={pathname}>
            Файли
          </NavLink>
          <NavLink href="/uk/admin/ppo" currentPath={pathname}>
            ППО
          </NavLink>
          <NavLink href="/uk/admin/defenders" currentPath={pathname}>
            Збори
          </NavLink>
          <NavLink href="/uk/admin/password" currentPath={pathname}>
            Мій пароль
          </NavLink>
          {isRoot && (
            <NavLink href="/uk/admin/users" currentPath={pathname}>
              Користувачі
            </NavLink>
          )}
          {isRoot && (
            <NavLink href="/uk/admin/journal" currentPath={pathname}>
              Журнал
            </NavLink>
          )}
          {isRoot && (
            <NavLink href="/uk/admin/csp-reports" currentPath={pathname}>
              CSP-звіти
            </NavLink>
          )}
        </div>
      </nav>
      <button
        className="shrink-0 w-full h-20 mx-auto flex items-center justify-center border border-white text-red font-semibold text-xl bg-white rounded-md hover:bg-red hover:text-white"
        onClick={handleLogout}
      >
        Вийти
      </button>
    </div>
  );
};

const NavLink = ({ href, children, currentPath }) => {
  // Визначення активного стану на основі шляху
  const isActive =
    currentPath === href ||
    (href === "/uk/admin/news" && currentPath.includes("/uk/admin/news")) ||
    (href === "/uk/admin/photo-report" && currentPath.includes("/uk/admin/photo-report"));

  return (
    <Link
      href={href}
      className={`text-2xl text-white font-bold uppercase ${
        isActive ? "underline underline-offset-2" : ""
      } hover:underline hover:underline-offset-2`}
    >
      {children}
    </Link>
  );
};

export default NavAdmin;
