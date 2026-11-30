"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { toggleNewsletterPublic } from "@/app/actions/newsletter";
import { ChevronDown, Copy, Check, Loader2, ArrowUpRight, Globe, Lock } from "lucide-react";
import { toast } from "sonner";

type NewsletterShareButtonProps = {
  newsletterId: string;
  initialIsPublic: boolean;
};

export default function NewsletterShareButton({
  newsletterId,
  initialIsPublic,
}: NewsletterShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [toggling, setToggling] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const t = event.target as Node;
      if (ref.current?.contains(t) || panelRef.current?.contains(t)) return;
      setOpen(false);
    }
    function close() {
      setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("resize", close);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/n/${newsletterId}`
      : "";

  async function handleToggle() {
    const next = !isPublic; // Determine the next state
    setToggling(true);
    const res = await toggleNewsletterPublic(newsletterId, next);
    setToggling(false);
    if (res.error) {
      toast.error(`Couldn't update sharing: ${res.error}`);
      return;
    }
    setIsPublic(next);
    toast.success(
      next ? "Newsletter is now public" : "Newsletter is now private",
    );
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div ref={ref} className="relative">
      {/* The button shows the current status, so you see it without opening */}
      <button
        onClick={() => {
          const r = ref.current?.getBoundingClientRect();
          // The panel hangs from the button's right edge (it is the last
          // control in the bar), 320px wide.
          if (r) setPos({ top: r.bottom + 8, left: Math.max(8, r.right - 320) });
          setOpen((v) => !v);
        }}
        className="btn btn-wash btn-sm gap-1.5"
        aria-label={`Sharing: ${isPublic ? "public" : "private"}`}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {isPublic ? (
          <Globe size={13} aria-hidden className="text-accent" />
        ) : (
          <Lock size={13} aria-hidden />
        )}
        {isPublic ? "Public" : "Private"}
        <ChevronDown
          size={13}
          aria-hidden
          className={`text-subtle-fg transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* In the body, not under the sticky header: the header has its own
          backdrop blur, and a blur inside a blur frosts nothing. */}
      {open && pos && typeof document !== "undefined" && createPortal(
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Share newsletter"
          style={{ position: "fixed", top: pos.top, left: pos.left, zIndex: 9999 }}
          // Tinted with the app canvas and filled to 85%: this panel holds
          // text and a link, and over a cover photo a 60% fill let the
          // photo's colours show through as a smudge behind them.
          className="panel glass-menu glass-view glass-dense w-80 origin-top-right rounded-xl border border-border elevated-lg animate-in fade-in-0 zoom-in-95 duration-150 motion-reduce:animate-none"
        >
          <div className="flex items-start justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">
                Share to web
              </p>
              <p className="mt-1 text-[13px] leading-snug text-muted-fg">
                {isPublic
                  ? "Anyone with the link can read it. Not listed in search."
                  : "Only you can see this newsletter."}
              </p>
            </div>
            <button
              onClick={handleToggle}
              disabled={toggling}
              role="switch"
              aria-checked={isPublic}
              aria-label="Public link"
              className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-150 disabled:opacity-60 ${
                isPublic
                  ? "border-accent bg-accent"
                  : "border-border-base bg-surface-alt"
              }`}
            >
              <span
                aria-hidden
                className={`flex size-3.5 items-center justify-center rounded-full transition-transform duration-150 motion-reduce:transition-none ${
                  isPublic
                    ? "translate-x-4.25 bg-accent-fg"
                    : "translate-x-0.5 bg-muted-fg"
                }`}
              >
                {toggling && (
                  <Loader2 size={10} className="animate-spin text-accent" />
                )}
              </span>
            </button>
          </div>

          {isPublic && (
            <div className="border-t border-border-muted p-3">
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate rounded-md border border-border bg-(--field-bg) px-2.5 py-1.5 font-mono text-xs text-muted-fg">
                  {shareUrl.replace(/^https?:\/\//, "")}
                </span>
                <button
                  onClick={handleCopy}
                  className="btn btn-sm btn-muted w-21 shrink-0"
                >
                  {copied ? (
                    <Check size={13} className="text-accent" aria-hidden />
                  ) : (
                    <Copy size={13} aria-hidden />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2.5 inline-flex items-center gap-1 text-[13px] text-muted-fg transition-colors hover:text-foreground"
              >
                Open public page
                <ArrowUpRight size={13} aria-hidden />
              </a>
            </div>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}
