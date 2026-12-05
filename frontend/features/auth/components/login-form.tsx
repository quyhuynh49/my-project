"use client";

import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/input";

import { useLogin } from "../hooks/use-login";

export function LoginForm() {
  const { handleSubmit, isPending, error } = useLogin();

  return (
    <form className="flex min-w-0 flex-col gap-2" onSubmit={handleSubmit}>
      <Input
        label="Email Address"
        required
        maxLength={254}
        type="email"
        name="email"
      />

      <PasswordInput
        label="Password"
        minLength={6}
        maxLength={128}
        required
        name="password"
      />

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error.message}
        </p>
      )}

      <Button type="submit" disabled={isPending} isLoading={isPending}>
        Login
      </Button>
    </form>
  );
}
