import type { Metadata } from "next";
import JournalClient from "@/app/(protected)/journals/_components/JournalClient";
import { notFound } from "next/navigation";
import { getTrades } from "@/app/actions/trade";
import { getJournalById } from "@/app/actions/journal";
import { TradesProps } from "@/lib/types/trade";

type Props = {
  params: Promise<{ journalId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { journalId } = await params;
  const { data: journal } = await getJournalById(journalId);
  return { title: journal?.name ?? "Journal" };
}

export default async function JournalPage({ params }: Props) {
  const { journalId } = await params;
  const [{ data, error }, { data: journalData }] = await Promise.all([
    getTrades(journalId),
    getJournalById(journalId),
  ]); // Fetch trades and journal data in parallel
  if (!journalData) {
    notFound();
  }
  if (error) {
    return (
      <div className="min-h-96 p-6">
        <p className="text-danger text-sm">Error loading trades: {error}</p>
      </div>
    );
  }

  return (
    <JournalClient
      trades={data as TradesProps}
      journalId={journalId}
      journalName={journalData.name}
      description={journalData.description}
      isFavorite={journalData.is_favorite}
      icon={journalData.icon}
      iconColor={journalData.icon_color}
    />
  );
}
