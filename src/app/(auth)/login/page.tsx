"use client";

import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import Link from "next/link";
import { Loader2 } from "lucide-react";

const LABEL = "text-[13px] font-medium text-foreground";
const INPUT =
  "h-10 w-full rounded-md border px-3 text-sm text-foreground placeholder:text-subtle-fg";

export default function LoginPage() {
  const [error, submitAction, isPending] = useActionState<
    string | null,
    FormData
  >(async (prev, formData) => {
    const res = await signIn(
      formData.get("email") as string,
      formData.get("password") as string,
    );
    return res?.error || null;
  }, null);

  return (
    <div className="auth-enter w-full max-w-sm">
      <h1 className="text-[1.875rem] text-foreground">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-fg">Sign in to your journal.</p>

      <form action={submitAction} className="mt-8 flex flex-col gap-5">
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
          <label htmlFor="password" className={LABEL}>
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className={INPUT}
          />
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
          className="btn btn-primary btn-deep btn-lg mt-1 w-full"
        >
          {isPending && <Loader2 size={15} className="animate-spin" aria-hidden />}
          {isPending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-fg">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-foreground transition-colors duration-(--dur-2) ease-(--ease) hover:text-accent">
          Sign up
        </Link>
      </p>
    </div>
  );
}
