"use client";

import {
  startTransition,
  use,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { ACTION_FAILED_MESSAGE, APP_NAME } from "@/lib/constants/app";
import { signIn } from "@/app/actions/auth";
import PasswordInput from "@/app/(auth)/PasswordInput";
import FormError from "@/app/(auth)/FormError";
import { Loader2 } from "lucide-react";

const LABEL = "text-[13px] font-medium text-foreground";
const INPUT =
  "h-10 w-full rounded-md border px-3 text-sm text-foreground placeholder:text-subtle-fg";

type LoginError = {
  message: string;
  fields: string[];
};

type Props = {
  searchParams: Promise<{ notice?: string | string[] }>;
};

export default function LoginPage({ searchParams }: Props) {
  // Only known codes show up, so a link can't put its own text on the page
  const checkEmail = use(searchParams).notice === "check-email";

  const passwordRef = useRef<HTMLInputElement>(null);

  const [result, submitAction, isPending] = useActionState<
    LoginError | null,
    FormData
  >(async (_prev, formData) => {
    try {
      const res = await signIn(
        formData.get("email") as string,
        formData.get("password") as string,
      );
      return { message: res.error, fields: res.fields ?? [] };
    } catch (err) {
      // A redirect also throws, so let that one through
      unstable_rethrow(err);
      return { message: ACTION_FAILED_MESSAGE, fields: [] };
    }
  }, null);

  // Typing hides the current error. The next failed try is a new object, so it shows again.
  const [dismissed, setDismissed] = useState<LoginError | null>(null);
  const error = result === dismissed ? null : result;

  useEffect(() => {
    if (!result?.fields.includes("password")) return;
    passwordRef.current?.focus();
    passwordRef.current?.select();
  }, [result]);

  // onSubmit instead of action, so React doesn't clear the fields on an error
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => submitAction(formData));
  };

  return (
    <div className="auth-enter w-full max-w-sm">
      <h1 className="text-[1.875rem] text-foreground">Log in to {APP_NAME}</h1>
      {checkEmail && (
        <p
          role="status"
          className="mt-4 rounded-md bg-accent-muted p-3 text-sm text-accent-muted-fg"
        >
          Check your email to confirm your account, then log in.
        </p>
      )}
      <form
        onSubmit={handleSubmit}
        onChange={() => setDismissed(result)}
        className="mt-8 flex flex-col gap-5"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className={LABEL}>
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoFocus
            autoComplete="email"
            aria-invalid={error?.fields.includes("email")}
            className={INPUT}
            placeholder="you@example.com"
          />
        </div>

        <div className="relative flex flex-col gap-1.5">
          <label htmlFor="password" className={LABEL}>
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            required
            autoComplete="current-password"
            ref={passwordRef}
            aria-invalid={error?.fields.includes("password")}
            aria-describedby={error ? "login-error" : undefined}
            className={INPUT}
          />
          {/* Out of the flow, so the button doesn't move when it shows up */}
          {error && (
            <FormError
              id="login-error"
              message={error.message}
              className="absolute top-full mt-1.5"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="btn btn-primary btn-cta btn-lg mt-4 w-full"
        >
          {isPending && (
            <Loader2 size={15} className="animate-spin" aria-hidden />
          )}
          {isPending ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-fg">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground transition-colors duration-(--dur-2) ease-(--ease) hover:text-accent"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
