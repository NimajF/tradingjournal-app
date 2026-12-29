import { File, type LucideProps } from "lucide-react";
import { ENTITY_ICONS, isEntityIcon } from "@/lib/constants/entityIcons";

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
