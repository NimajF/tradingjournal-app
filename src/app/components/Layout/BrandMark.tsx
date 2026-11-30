import { useId } from "react";
import { APP_NAME } from "@/lib/constants/app";

// A sheet of paper with one diagonal tear near the top. The tear is masked out
// (transparent), so the logo works on any background. It uses the text color.
export function BrandGlyph({ size = 24 }: { size?: number }) {
  const maskId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <mask id={maskId}>
        <rect width="24" height="24" fill="#fff" />
        <g transform="rotate(-22 12 9.5)">
          <rect x="-10" y="8.2" width="44" height="2.6" fill="#000" />
        </g>
      </mask>
      <rect
        x="5"
        y="2"
        width="14"
        height="20"
        rx="3.5"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

// `quiet` is the smaller grey version used inside the app, so it doesn't
// stand out more than the sidebar icons.
export default function BrandMark({
  size = 24,
  showName = true,
  nameClassName = "",
  quiet = false,
}: {
  size?: number;
  showName?: boolean;
  nameClassName?: string;
  quiet?: boolean;
}) {
  return (
    <span
      className={`flex items-center select-none ${
        quiet ? "gap-2 text-muted-fg" : "gap-2.5 text-foreground"
      }`}
    >
      <BrandGlyph size={quiet ? 20 : size} />
      {showName && (
        <span
          className={`tracking-tight whitespace-nowrap ${
            quiet
              ? "text-sm font-medium text-foreground"
              : "text-[15px] font-semibold"
          } ${nameClassName}`}
        >
          {APP_NAME}
        </span>
      )}
    </span>
  );
}
