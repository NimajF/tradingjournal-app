import type { Metadata } from "next";
import JournalsList from "@/app/(protected)/journals/_components/JournalsList";
import { getJournals } from "@/app/actions/journal";

export const metadata: Metadata = { title: "Journals" };

export default async function JournalPage() {
  const { data, error } = await getJournals();

  if (error) {
    return (
      <div className="min-h-96 p-6">
        <p className="text-danger text-sm">Error loading journals: {error}</p>
      </div>
    );
  }

  return <JournalsList journals={data ?? []} />;
}
