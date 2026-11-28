import type { DefaultSession } from "next-auth";
import type { UserRole } from "./user";

declare module "next-auth" {
  interface User {
    username: string;
    token: string;
    role: UserRole;
    // exp/iat бекового JWT (секунди)
    exp?: number;
    iat?: number;
  }

  interface Session {
    user: {
      username: string;
      token: string;
      // лише для меню; доступ перевіряє бек
      role: UserRole;
    } & DefaultSession["user"];
    // коли спливає бековий JWT (секунди)
    tokenExp?: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    user?: {
      username: string;
      token: string;
      role: UserRole;
    };
    // exp бекового JWT; власне `exp` токена next-auth перезаписує сам
    accessExp?: number;
  }
}
