import { Newspaper, Notebook, type LucideProps } from "lucide-react";
import { ENTITY_ICONS, isEntityIcon } from "@/lib/constants/entityIcons";

const FALLBACK = { journal: Notebook, newsletter: Newspaper };

type Props = Omit<LucideProps, "color"> & {
  kind: keyof typeof FALLBACK; // picks the default icon
  icon?: string | null;
  color?: string | null; // a key from ICON_COLORS, not a CSS color
};

// Shows the chosen icon, or the default when there is none or it's unknown
export default function EntityIcon({ kind, icon, color, ...props }: Props) {
  const Icon = icon && isEntityIcon(icon) ? ENTITY_ICONS[icon] : FALLBACK[kind];

  // The color is a key, CSS turns it into a value for each theme
  return <Icon aria-hidden data-icon-color={color ?? undefined} {...props} />;
}
