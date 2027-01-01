"use client";

import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { toggleNewsletterPublic } from "@/app/actions/newsletter";
import {
  ChevronDown,
  Copy,
  Check,
  Loader2,
  ArrowUpRight,
  Globe,
  Lock,
} from "lucide-react";
import { toast } from "sonner";

type NewsletterShareButtonProps = {
  newsletterId: string;
  initialIsPublic: boolean;
};

export default function NewsletterShareButton({
  newsletterId,
  initialIsPublic,
}: NewsletterShareButtonProps) {
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [toggling, setToggling] = useState(false);
  const [copied, setCopied] = useState(false);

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
      toast.error(res.error);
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
    <Popover.Root>
      <Popover.Trigger
        className="group btn btn-wash btn-sm gap-1.5 px-2.5! text-xs! border-(--nav-edge)! hover:text-foreground!"
        aria-label={`Sharing: ${isPublic ? "public" : "private"}`}
      >
        {isPublic ? (
          <Globe size={13} aria-hidden className="text-accent" />
        ) : (
          <Lock size={13} aria-hidden />
        )}
        <span className="hidden sm:inline">
          {isPublic ? "Public" : "Private"}
        </span>
        <ChevronDown
          size={13}
          aria-hidden
          className="text-subtle-fg transition-transform duration-150 group-data-popup-open:rotate-180"
        />
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-60">
          <Popover.Popup
            aria-label="Share newsletter"
            className="panel glass-menu glass-view glass-dense w-80 origin-(--transform-origin) rounded-xl border border-border elevated-lg outline-none transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-97 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none"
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
                    className="btn btn-sm btn-muted w-24 shrink-0 [&_svg]:shrink-0"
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
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
