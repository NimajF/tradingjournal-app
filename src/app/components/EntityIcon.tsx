import { File, type LucideProps } from "lucide-react";
import {
  ENTITY_ICONS,
  EMOJIS,
  isEntityIcon,
  isEmoji,
} from "@/lib/constants/entityIcons";

// A blank page for both. Their section already has the notebook and the newspaper
const FALLBACK = { journal: File, newsletter: File };

type Props = Omit<LucideProps, "color"> & {
  kind: keyof typeof FALLBACK; // picks the default icon
  icon?: string | null;
  color?: string | null; // a key from ICON_COLORS, not a CSS color
};

// Shows the chosen icon, or the default when there is none or it's unknown
export default function EntityIcon({ kind, icon, color, ...props }: Props) {
  const Icon = icon && isEntityIcon(icon) ? ENTITY_ICONS[icon] : FALLBACK[kind];

  // An emoji is text, so the icon size becomes a box and a font size
  if (icon && isEmoji(icon)) {
    return (
      <span
        aria-hidden
        className={`inline-flex shrink-0 items-center justify-center leading-none ${props.className ?? ""}`}
        style={{
          width: props.size,
          height: props.size,
          fontSize: Number(props.size ?? 24) * 0.85,
        }}
      >
        {EMOJIS[icon]}
      </span>
    );
  }

  // The color is a key, CSS turns it into a value for each theme.
  // data-icon-default greys out the page while nothing was picked
  return (
    <Icon
      aria-hidden
      data-icon-color={color ?? undefined}
      data-icon-default={!icon && !color ? "" : undefined}
      {...props}
    />
  );
}
