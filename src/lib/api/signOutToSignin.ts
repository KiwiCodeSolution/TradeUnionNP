import { signOut } from "next-auth/react";

// signOut({ callbackUrl }) будує адресу переходу з NEXTAUTH_URL на сервері, і при хибній змінній
// користувача кидає на інший домен. Сесію закриваємо без редиректу, а перехід робимо самі —
// на поточному домені.
export async function signOutToSignin() {
  try {
    await signOut({ redirect: false });
  } finally {
    window.location.assign("/signin");
  }
}
