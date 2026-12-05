import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-start justify-center bg-[#f7f7f5] px-4 py-6 sm:px-6 sm:py-12">
      <section
        aria-labelledby="login-title"
        className="w-full min-w-0 max-w-110 rounded-lg border border-[#dededb] bg-white px-5 py-8 sm:px-10 sm:py-10"
      >
        <LoginForm />
      </section>
    </main>
  );
}
