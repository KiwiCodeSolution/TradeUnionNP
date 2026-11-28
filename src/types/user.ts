// За DTO бека: nova_poshta_server/src/users (GET/POST/PUT /user — лише root)
export type UserRole = "root" | "admin";

export interface AdminUser {
  _id: string;
  username: string;
  email: string;
  phone: string;
  // у старих записах поля немає → admin
  role?: UserRole;
}

export interface UserFormValues {
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  // при редагуванні порожній = не змінювати
  password: string;
}

export const MIN_PASSWORD_LENGTH = 12;
