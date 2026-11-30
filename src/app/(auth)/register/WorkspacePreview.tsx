import BrandMark from "@/app/components/Layout/BrandMark";

// Preview of the empty Journals page with the username being typed.
// Only visual, so it's hidden from screen readers.
export default function WorkspacePreview({
  username,
  className = "",
}: {
  username: string;
  className?: string;
}) {
  const name = username.trim().toLowerCase();
  const initials = name.slice(0, 2).toUpperCase();

  return (
    <div
      aria-hidden
      className={`panel overflow-hidden rounded-2xl border border-border bg-view elevated-lg ${className}`}
    >
      <div className="flex h-14 items-center justify-between border-b border-border px-5">
        <BrandMark />

        <div className="flex min-w-0 items-center gap-2">
          {initials ? (
            <span
              key={initials}
              className="auth-swap flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-fg"
            >
              {initials}
            </span>
          ) : (
            <span className="size-7 shrink-0 rounded-full border border-dashed border-border-base" />
          )}
          <span
            className={`truncate text-sm ${name ? "text-foreground" : "text-subtle-fg"}`}
          >
            {name || "username"}
          </span>
        </div>
      </div>

      <div className="px-7 pb-14 pt-7">
        {/* A p and not an h1, the register page already has one. */}
        <p className="text-[1.875rem] font-[680] leading-[1.1] tracking-[-0.034em] text-foreground">
          Journals
        </p>

        {/* Same as the real empty state on /journals. */}
        <div className="flex flex-col items-center pt-16 text-center">
          <p className="text-[17px] font-semibold leading-snug tracking-[-0.02em] text-foreground">
            Create your first journal
          </p>
          <p className="mt-1.5 max-w-xs text-[13px] leading-normal text-muted-fg text-pretty">
            A journal groups the trades you want to review together: a
            month, a strategy, an account.
          </p>
          <span className="btn btn-muted btn-sm pointer-events-none mt-5">
            New journal
          </span>
        </div>
      </div>
    </div>
  );
}
