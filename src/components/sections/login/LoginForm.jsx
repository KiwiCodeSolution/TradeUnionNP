"use client";

import { Hide, Show } from "@/components/icons/IconsComponents";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import Loader from "@/components/UI/loader/Loader";
import toast from "react-hot-toast";

const LoginForm = () => {
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // Додаємо стан для лоадера

  const router = useRouter();

  const handleSubmit = async event => {
    event.preventDefault();

    if (!password || !username) {
      setError("Всі поля потрібно заповнити");
      return;
    }

    setLoading(true);

    try {
      const res = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (res && !res.error) {
        await router.push("/admin/news?page=1&archive=false");

        setUsername("");
        setPassword("");
      } else {
        toast.error(`Неправильне ім'я користувача або пароль.`);
        // setError("Неправильне ім'я користувача або пароль");
      }
    } catch (error) {
      console.error("Помилка під час авторизації:", error);
      toast.error(`Сталася помилка. Спробуйте пізніше.`);

      // setError("Сталася помилка. Спробуйте пізніше.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username || password) {
      setError("");
    }
  }, [username, password]);

  return loading ? (
    <Loader />
  ) : (
    <form onSubmit={handleSubmit} className="w-2/3 mt-10 flex flex-col gap-y-10 relative">
      <div className="flex items-end justify-between">
        <label htmlFor="username">Username</label>
        <input
          type="text"
          id="username"
          className="w-4/5 outline-none px-4 py-2 border-b border-red"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
      </div>
      <div className="flex items-end justify-between relative">
        <label htmlFor="password">Password</label>
        <input
          type={isShowPassword ? "text" : "password"}
          id="password"
          className={`w-4/5 outline-none px-4 py-2 border-b border-red `}
          onChange={e => setPassword(e.target.value)}
          value={password}
        />
        <button
          className="absolute top-1/2 -translate-y-1/2 right-2"
          type="button"
          onClick={() => setIsShowPassword(!isShowPassword)}
        >
          {isShowPassword ? (
            <Show className={"w-6 h-6 fill-red"} />
          ) : (
            <Hide className={"w-6 h-6 fill-red"} />
          )}
        </button>
        {error && <p className="absolute -bottom-8 left-0 text-red italic text-lg">{error}</p>}
      </div>

      <button
        type="submit"
        className="w-1/2 h-10 border border-red rounded-2xl text-red text-xl font-semibold hover:bg-red hover:text-white mx-auto"
      >
        Вхід
      </button>
      <Link href="/uk/forgot-password" className="-mt-4 text-center text-red underline">
        Забули пароль?
      </Link>
    </form>
  );
};

export default LoginForm;
