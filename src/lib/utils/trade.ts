import { Trade } from "@/lib/types/trade";

// Shared by the breadcrumb, the tab title and the page metadata so they never drift apart.
export function getTradeDisplayTitle(
  trade: Pick<Trade, "title" | "symbol">,
): string {
  return trade.title?.trim() || trade.symbol || "Trade";
}

// Empty means USD. Letters only, 3 to 6, so ISO codes and tickers like USDT both fit.
export function normalizeCurrency(raw: string): string | null {
  const code = raw.trim().toUpperCase();
  if (code === "") return "USD";
  return /^[A-Z]{3,6}$/.test(code) ? code : null; // Invalid currency code, return null to indicate error
}

// An empty number field means no value, not 0
export function toNumber(v: string): number | null {
  return v === "" ? null : Number(v);
}
