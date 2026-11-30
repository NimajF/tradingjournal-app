import { getOptionalUser } from "@/lib/auth/session";
import Navbar from "@/app/components/Layout/Navbar";
import "./landing.css";

// The landing is always dark with the Terminal palette, no matter what the
// visitor picked inside the app.
export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getOptionalUser();
  return (
    <div
      className="lp dark flex min-h-dvh flex-col text-foreground"
      data-theme="terminal"
    >
      <Navbar user={user} autoHide />
      <main>{children}</main>
    </div>
  );
}
