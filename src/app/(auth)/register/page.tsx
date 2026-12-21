"use client";

import { startTransition, useActionState, useState } from "react";
import { signUp } from "@/app/actions/auth";
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/validations/validations";
import Link from "next/link";
import PasswordInput from "@/app/(auth)/PasswordInput";
import { Loader2 } from "lucide-react";
import WorkspacePreview from "./WorkspacePreview";

const LABEL = "text-[13px] font-medium text-foreground";
const INPUT =
  "h-10 w-full rounded-md border px-3 text-sm text-foreground placeholder:text-subtle-fg";
const HINT = "text-xs text-subtle-fg";

export default function RegisterPage() {
  // Only feeds the preview, the form still reads its own FormData.
  const [username, setUsername] = useState("");

  const [error, submitAction, isPending] = useActionState<
    string | null,
    FormData
  >(async (_prev, formData) => {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const username = formData.get("username") as string;

    const emailError = validateEmail(email);
    if (emailError) return emailError;

    const normalizedUsername = username.trim().toLowerCase();
    const usernameError = validateUsername(normalizedUsername);
    if (usernameError) return usernameError;

    const passwordError = validatePassword(password);
    if (passwordError) return passwordError;

    const result = await signUp(email, password, username);
    return result?.error ?? null;
  }, null);

  // onSubmit instead of action, so React doesn't clear the fields on an error
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => submitAction(formData));
  };

  return (
    <div className="grid w-full max-w-5xl items-center gap-16 lg:grid-cols-[24rem_minmax(0,1fr)]">
      <div className="auth-enter mx-auto w-full max-w-sm lg:mx-0">
        <h1 className="text-[1.875rem] text-foreground">Start your journal</h1>
        <p className="mt-1 text-sm text-muted-fg">
          There&apos;s no broker to connect
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className={LABEL}>
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className={INPUT}
              placeholder="you@example.com"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="username" className={LABEL}>
              Username
            </label>
            <div className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-subtle-fg"
              >
                @
              </span>
              <input
                id="username"
                name="username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-describedby="username-hint"
                className={`${INPUT} pl-7`}
                placeholder="myusername"
              />
            </div>
            <p id="username-hint" className={HINT}>
              Letters, numbers, _ and -
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className={LABEL}>
              Password
            </label>
            <PasswordInput
              id="password"
              name="password"
              required
              autoComplete="new-password"
              aria-describedby="password-hint"
              className={INPUT}
            />
            <p id="password-hint" className={HINT}>
              At least 6 characters
            </p>
          </div>

          {error && (
            <div className="rounded-md bg-loss-muted p-3 text-sm text-loss-muted-fg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            aria-busy={isPending}
            className="btn btn-primary btn-cta btn-lg mt-1 w-full"
          >
            {isPending && (
              <Loader2 size={15} className="animate-spin" aria-hidden />
            )}
            {isPending ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-fg">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground transition-colors duration-(--dur-2) ease-(--ease) hover:text-accent"
          >
            Log in
          </Link>
        </p>
      </div>

      <WorkspacePreview
        username={username}
        className="auth-enter auth-enter-late hidden lg:block"
      />
    </div>
  );
}
