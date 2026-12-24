import { ArrowUp, ArrowDown } from "lucide-react";

// No color here, a short is not a loss. Only P&L and Result get color in a row.
export default function TradePositionBadge({
  position,
}: {
  position: "long" | "short";
}) {
  const isLong = position === "long";
  return (
    <span className="chip">
      {isLong ? (
        <ArrowUp
          size={11}
          strokeWidth={2.5}
          className="text-foreground"
          aria-hidden
        />
      ) : (
        <ArrowDown
          size={11}
          strokeWidth={2.5}
          className="text-foreground"
          aria-hidden
        />
      )}
      {isLong ? "Long" : "Short"}
    </span>
  );
}
