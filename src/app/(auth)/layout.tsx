import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import BrandMark from "@/app/components/Layout/BrandMark";
import { DEFAULT_COLOR_THEME } from "@/lib/constants/themes";
import "./auth.css";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/journals");
  }

  // Always dark with the default palette, like the landing.
  // The bottom padding matches the header height so the form looks centered.
  return (
    <div
      className="dark flex min-h-dvh flex-col bg-view text-foreground"
      data-theme={DEFAULT_COLOR_THEME}
    >
      <header className="mx-auto flex h-14 w-full max-w-6xl shrink-0 items-center px-4 sm:px-6">
        <Link href="/" className="rounded-md">
          <BrandMark />
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-14 sm:px-6">
        {children}
      </main>
    </div>
  );
}
