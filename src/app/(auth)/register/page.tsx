"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { signUp } from "@/app/actions/auth";
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/validations/validations";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { ACTION_FAILED_MESSAGE } from "@/lib/constants/app";
import PasswordInput from "@/app/(auth)/PasswordInput";
import FormError from "@/app/(auth)/FormError";
import { Loader2 } from "lucide-react";
import WorkspacePreview from "./WorkspacePreview";

const LABEL = "text-[13px] font-medium text-foreground";
const INPUT =
  "h-10 w-full rounded-md border px-3 text-sm text-foreground placeholder:text-subtle-fg";
const HINT = "text-xs text-subtle-fg";

type RegisterError = {
  message: string;
  fields: string[];
};

export default function RegisterPage() {
  // Only feeds the preview, the form still reads its own FormData.
  const [username, setUsername] = useState("");

  const [result, submitAction, isPending] = useActionState<
    RegisterError | null,
    FormData
  >(async (_prev, formData) => {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const username = formData.get("username") as string;

    const emailError = validateEmail(email);
    if (emailError) return { message: emailError, fields: ["email"] };

    const normalizedUsername = username.trim().toLowerCase();
    const usernameError = validateUsername(normalizedUsername);
    if (usernameError) return { message: usernameError, fields: ["username"] };

    const passwordError = validatePassword(password);
    if (passwordError) return { message: passwordError, fields: ["password"] };

    try {
      const res = await signUp(email, password, username);
      return { message: res.error, fields: res.fields ?? [] };
    } catch (err) {
      // A redirect also throws, so let that one through
      unstable_rethrow(err);
      return { message: ACTION_FAILED_MESSAGE, fields: [] };
    }
  }, null);

  // Typing hides the current error, same as in login
  const [dismissed, setDismissed] = useState<RegisterError | null>(null);
  const error = result === dismissed ? null : result;

  const emailError = error?.fields.includes("email");
  const usernameError = error?.fields.includes("username");
  const passwordError = error?.fields.includes("password");
  // An error with no field (like no connection) goes in the last line
  const generalError = error?.fields.length === 0;

  // Each input's id is its field name
  useEffect(() => {
    const field = result?.fields[0];
    if (field) document.getElementById(field)?.focus();
  }, [result]);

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

        <form
          onSubmit={handleSubmit}
          onChange={() => setDismissed(result)}
          className="mt-8 flex flex-col gap-5"
        >
          <div className="relative mb-3 flex flex-col gap-1.5">
            <label htmlFor="email" className={LABEL}>
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              aria-invalid={emailError}
              aria-describedby={emailError ? "email-error" : undefined}
              className={INPUT}
              placeholder="you@example.com"
            />
            {/* Out of the flow, so the button doesn't move when it shows up */}
            {error && emailError && (
              <FormError
                id="email-error"
                message={error.message}
                className="absolute top-full mt-1.5"
              />
            )}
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
                aria-invalid={usernameError}
                aria-describedby="username-hint"
                className={`${INPUT} pl-7`}
                placeholder="myusername"
              />
            </div>
            {error && usernameError ? (
              <FormError id="username-hint" message={error.message} />
            ) : (
              <p id="username-hint" className={HINT}>
                Letters, numbers, _ and -
              </p>
            )}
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
              aria-invalid={passwordError}
              aria-describedby="password-hint"
              className={INPUT}
            />
            {error && (passwordError || generalError) ? (
              <FormError id="password-hint" message={error.message} />
            ) : (
              <p id="password-hint" className={HINT}>
                At least 6 characters
              </p>
            )}
          </div>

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
