import AuthCard from "@/components/sections/login/AuthCard";
import ResetPasswordForm from "@/components/sections/login/ResetPasswordForm";

export const metadata = {
  title: "АдмінПанель | Новий пароль",
};

export default function Page() {
  return (
    <AuthCard title="Новий пароль">
      <ResetPasswordForm />
    </AuthCard>
  );
}
