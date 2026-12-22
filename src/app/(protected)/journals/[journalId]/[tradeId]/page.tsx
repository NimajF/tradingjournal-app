import type { Metadata } from "next";
import TradeDetailClient from "./TradeDetailClient";
import { notFound } from "next/navigation";
import { Trade } from "@/lib/types/trade";
import { getTradeById } from "@/app/actions/trade";
import { getJournalById } from "@/app/actions/journal";
import { getTradeDisplayTitle } from "@/lib/utils/trade";

type TradePageProps = {
  params: Promise<{ journalId: string; tradeId: string }>;
};

export async function generateMetadata({
  params,
}: TradePageProps): Promise<Metadata> {
  const { journalId, tradeId } = await params;
  const [{ data: trade }, { data: journal }] = await Promise.all([
    getTradeById(tradeId),
    getJournalById(journalId),
  ]);
  if (!trade) return { title: "Trade" };
  const tradeLabel = getTradeDisplayTitle(trade);
  return { title: journal ? `${tradeLabel} · ${journal.name}` : tradeLabel };
}

export default async function TradePage({ params }: TradePageProps) {
  const { journalId, tradeId } = await params;
  const [
    { data: trade, error: tradeError },
    { data: journal, error: journalError },
  ] = await Promise.all([getTradeById(tradeId), getJournalById(journalId)]);

  if (
    tradeError ||
    journalError ||
    !trade ||
    !journal ||
    trade.journal_id !== journalId
  )
    notFound();

  return (
    <TradeDetailClient
      tradeData={trade as Trade}
      journalId={journalId}
      journalName={journal.name}
    />
  );
}
