import { Trade } from "@/lib/types/trade";

// Shared by the breadcrumb, the tab title and the page metadata so they never drift apart.
export function getTradeDisplayTitle(
  trade: Pick<Trade, "title" | "symbol">,
): string {
  return trade.title?.trim() || trade.symbol || "Trade";
}
