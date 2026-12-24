"use client";

import { Star } from "lucide-react";
import { toggleFavoriteJournal } from "@/app/actions/journal";

type ToggleFavoriteStarProps = {
  journalId: string;
  isFavorite: boolean;
};

export default function ToggleFavoriteStar({
  journalId,
  isFavorite,
}: ToggleFavoriteStarProps) {
  return (
    <button
      onClick={() => toggleFavoriteJournal(journalId, !isFavorite)}
      className={[
        "icon-chip outline-none",
        isFavorite
          ? "text-favorite"
          : "text-muted-fg hover:text-foreground",
      ].join(" ")}
      aria-label={isFavorite ? "Unmark as favorite" : "Mark as favorite"}
    >
      <Star
        size={16}
        fill={isFavorite ? "currentColor" : "none"}
        strokeWidth={2}
      />
    </button>
  );
}
