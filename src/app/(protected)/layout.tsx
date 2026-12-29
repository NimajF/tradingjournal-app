import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth/session";
import { getSidebarJournals } from "@/app/actions/journal";
import { getSidebarNewsletters } from "@/app/actions/newsletter";
import ProtectedShell from "@/app/(protected)/ProtectedShell";
import { Toaster } from "@/app/components/sonner";
import {
  SIDEBAR_COLLAPSED_COOKIE,
  SIDEBAR_CLOSED_COOKIE,
} from "@/lib/constants/app";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // All four load at the same time. Each name takes the result in the same position
  const [user, journals, newsletters, cookieStore] = await Promise.all([
    getCurrentUser(),
    getSidebarJournals(),
    getSidebarNewsletters(),
    cookies(),
  ]);
  const initialSidebarCollapsed =
    cookieStore.get(SIDEBAR_COLLAPSED_COOKIE)?.value === "true";
  // Ids of the closed sections joined by dots, like "journals.newsletters".
  // Without the cookie, ?. gives undefined and ?? turns it into an empty list
  const initialClosedSections =
    cookieStore.get(SIDEBAR_CLOSED_COOKIE)?.value.split(".") ?? [];

  return (
    <ProtectedShell
      user={user}
      journals={journals}
      newsletters={newsletters}
      initialSidebarCollapsed={initialSidebarCollapsed}
      initialClosedSections={initialClosedSections}
    >
      {children}
      <Toaster />
    </ProtectedShell>
  );
}
