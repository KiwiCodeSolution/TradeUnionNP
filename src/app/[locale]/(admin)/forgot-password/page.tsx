import AuthCard from "@/components/sections/login/AuthCard";
import ForgotPasswordForm from "@/components/sections/login/ForgotPasswordForm";

export const metadata = {
  title: "АдмінПанель | Відновлення пароля",
};

export default function Page() {
  return (
    <AuthCard title="Відновлення пароля">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
