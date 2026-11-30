import type { Metadata } from "next";
import NewJournalPageClient from "./NewJournalPageClient";

export const metadata: Metadata = { title: "New Journal" };

export default function NewJournalPage() {
  return <NewJournalPageClient />;
}
