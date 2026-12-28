import Image from "next/image";
import Link from "next/link";
import type { NewsletterListItem } from "@/lib/types/newsletter";
import EntityIcon from "@/app/components/EntityIcon";
import { autoColor } from "@/lib/constants/entityIcons";
import { Globe, Star } from "lucide-react";

function shortDate(value: string) {
  const d = new Date(value);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(d);
}

interface NewsletterCardProps {
  newsletter: NewsletterListItem;
}

export default function NewsletterCard({ newsletter }: NewsletterCardProps) {
  const hasImage = !!newsletter.cover_image_url;
  const minutes = newsletter.reading_minutes;
  const chosen = newsletter.icon || newsletter.icon_color;

  return (
    <Link
      href={`/newsletters/${newsletter.id}`}
      className="group flex h-full min-h-61 min-w-0 flex-col overflow-hidden rounded-2xl
                 bg-surface border border-border shadow-(--shadow-card)
                 hover:border-(--lift-edge) hover:shadow-(--shadow-lift)
                 transition-[box-shadow,border-color] duration-(--dur-2) ease-(--ease)"
    >
      {/* Without a cover the banner takes the icon color, or one from the id */}
      <div
        data-cover-color={
          hasImage
            ? undefined
            : (newsletter.icon_color ?? autoColor(newsletter.id))
        }
        className="relative h-23 w-full shrink-0 overflow-hidden bg-surface-alt"
      >
        {hasImage && (
          <Image
            src={newsletter.cover_image_url!}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 320px"
          />
        )}
      </div>

      {/* Sits on the edge of the banner */}
      <span className="relative -mt-4.75 ml-3.5 flex size-9.5 shrink-0 items-center justify-center rounded-sm border border-border bg-surface">
        <EntityIcon
          kind="newsletter"
          icon={newsletter.icon}
          color={newsletter.icon_color}
          size={19}
          strokeWidth={1.75}
          className={chosen ? "text-foreground" : "text-subtle-fg"}
        />
      </span>

      <div className="flex flex-1 flex-col gap-1 px-3.5 pb-3 pt-2">
        <h3
          data-slot="card-title"
          className="line-clamp-2 text-[14.5px] font-semibold leading-snug text-foreground"
        >
          {newsletter.title}
        </h3>
        {newsletter.description && (
          <p className="line-clamp-2 text-[12.5px] leading-normal text-muted-fg">
            {newsletter.description}
          </p>
        )}

        <div className="mt-auto flex items-center gap-2.5 pt-2 text-xs text-muted-fg">
          <time
            dateTime={newsletter.created_at}
            className="[font-variant-numeric:tabular-nums]"
          >
            {shortDate(newsletter.created_at)}
          </time>
          {minutes !== null && (
            <span className="[font-variant-numeric:tabular-nums]">
              {minutes} min read
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-2">
            {newsletter.is_favorite && (
              <span title="Favorite" className="inline-flex">
                <Star
                  size={12}
                  aria-hidden
                  className="text-favorite fill-favorite"
                />
                <span className="sr-only">Favorite</span>
              </span>
            )}
            {newsletter.is_public && (
              <span title="Public" className="inline-flex">
                <Globe size={13} aria-hidden className="text-accent" />
                <span className="sr-only">Public</span>
              </span>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}
