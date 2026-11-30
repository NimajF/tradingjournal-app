import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import type { TradeResult } from "@/lib/types/trade";

// Same chip as TradePositionBadge. The color goes on the icon only, so a win
// and a loss weigh the same and the word stays readable.
const RESULTS = {
  win: { Icon: TrendingUp, color: "text-profit", label: "Win" },
  loss: { Icon: TrendingDown, color: "text-loss", label: "Loss" },
  breakeven: { Icon: Minus, color: "text-muted-fg", label: "Breakeven" },
} as const;

export default function TradeResultBadge({
  result,
  short = false,
}: {
  result: TradeResult;
  // "Even" instead of "Breakeven", for tight table columns
  short?: boolean;
}) {
  const { Icon, color, label } = RESULTS[result];
  return (
    <span className="chip">
      <Icon size={12} strokeWidth={2.25} className={`shrink-0 ${color}`} aria-hidden />
      {short && result === "breakeven" ? "Even" : label}
    </span>
  );
}
