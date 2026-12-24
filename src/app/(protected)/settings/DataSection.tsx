import { getJournals, getJournalsCount } from "@/app/actions/journal";
import ExportButton from "./ExportButton";
import {
  getNewsletterExportOptions,
  getNewslettersCount,
} from "@/app/actions/newsletter";
import { NotebookPen, Newspaper } from "lucide-react";

export default async function DataSection() {
  const [journals, newsletters, journalList, newsletterOptions] =
    await Promise.all([
      getJournalsCount(),
      getNewslettersCount(),
      getJournals(),
      getNewsletterExportOptions(),
    ]);
  // Only send the fields the modal needs to the client.
  const exportable = (journalList.data ?? []).map(
    ({ id, name, is_favorite, trade_count, last_trade_date, symbols }) => ({
      id,
      name,
      is_favorite,
      trade_count,
      last_trade_date,
      symbols,
    }),
  );

  return (
    <>
      <div className="pb-4 mb-6 border-b border-border">
        <h2
          data-slot="section-title"
          className="text-sm font-semibold text-foreground"
        >
          Data
        </h2>
        <p className="text-xs text-muted-fg mt-0.5">Overview of your content</p>
      </div>

      <div className="space-y-8">
        <div>
          <p className="text-xs font-semibold text-muted-fg mb-1">Overview</p>

          <div className="flex items-center justify-between gap-6 py-4 border-b border-border-muted">
            <div className="flex items-center gap-2.5">
              <NotebookPen
                size={15}
                strokeWidth={1.75}
                className="text-muted-fg shrink-0"
              />
              <div>
                <p className="text-sm font-medium text-foreground">Journals</p>
                <p className="text-xs text-muted-fg mt-0.5">
                  Total journals in your account
                </p>
              </div>
            </div>
            <span className="text-sm font-medium text-foreground">
              {journals.data ?? 0}
            </span>
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="flex items-center gap-2.5">
              <Newspaper
                size={15}
                strokeWidth={1.75}
                className="text-muted-fg shrink-0"
              />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Newsletters
                </p>
                <p className="text-xs text-muted-fg mt-0.5">
                  Total newsletters in your account
                </p>
              </div>
            </div>
            <span className="text-sm font-medium text-foreground">
              {newsletters.data ?? 0}
            </span>
          </div>
        </div>

        {/* Export & storage */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="text-xs font-semibold text-muted-fg">
              Export & storage
            </p>
          </div>
          <p className="text-xs text-muted-fg mb-3">
            Export a journal as a PDF or an Excel spreadsheet, or a newsletter
            as a PDF, at any time. Later, this will let old trades be archived
            out of the database without losing access to them.
          </p>

          <div className="flex items-center justify-between gap-6 py-4 border-b border-border-muted">
            <div className="flex items-center gap-2.5">
              <NotebookPen
                size={15}
                strokeWidth={1.75}
                className="text-muted-fg shrink-0"
              />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Journals data
                </p>
                <p className="text-xs text-muted-fg mt-0.5">
                  Export a journal as PDF or Excel
                </p>
              </div>
            </div>
            <ExportButton kind="journal" items={exportable} />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="flex items-center gap-2.5">
              <Newspaper
                size={15}
                strokeWidth={1.75}
                className="text-muted-fg shrink-0"
              />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Newsletters data
                </p>
                <p className="text-xs text-muted-fg mt-0.5">
                  Export a newsletter as PDF
                </p>
              </div>
            </div>
            <ExportButton kind="newsletter" items={newsletterOptions} />
          </div>
        </div>
      </div>
    </>
  );
}
