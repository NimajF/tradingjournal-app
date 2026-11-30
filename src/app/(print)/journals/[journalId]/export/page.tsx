import type { Metadata } from "next";
import type { Trade } from "@/lib/types/trade";
import { notFound } from "next/navigation";
import { getTrades } from "@/app/actions/trade";
import { getJournalById } from "@/app/actions/journal";
import { formatDate, formatSignedCurrency } from "@/lib/utils/format";
import { getTradeDisplayTitle } from "@/lib/utils/trade";
import {
  isEmptyNoteContent,
  wrapImagesForPrint,
} from "@/lib/utils/noteContent";
import PrintControls from "@/app/(print)/_components/PrintControls";
import PrintStyles from "@/app/(print)/_components/PrintStyles";

type Props = { params: Promise<{ journalId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { journalId } = await params;
  const { data: journal } = await getJournalById(journalId);
  // The browser uses the tab title as the PDF file name.
  // `absolute` skips the " · Edgebook" suffix.
  return {
    title: {
      absolute: journal ? `${journal.name} - trades` : "Export",
    },
  };
}

export default async function JournalExportPage({ params }: Props) {
  const { journalId } = await params;
  const [{ data, error }, { data: journal }] = await Promise.all([
    getTrades(journalId),
    getJournalById(journalId),
  ]);
  if (!journal) notFound();
  if (error) {
    return (
      <p className="p-6 text-sm text-loss">Error loading trades: {error}</p>
    );
  }
  // getTrades returns newest first, the report goes oldest first.
  // "YYYY-MM-DD" strings sort fine as plain text.
  const trades = [...(data as Trade[])].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  // The net profit/loss is the sum of all trade profits.
  const net = trades.reduce((sum, trade) => sum + trade.profit, 0);
  const currency = trades[0]?.currency ?? "USD";

  return (
    // w-full because body is a flex column and mx-auto alone shrinks it.
    // print:p-0 because @page already sets the paper margin.
    <main className="mx-auto w-full max-w-3xl px-6 py-10 print:p-0">
      <PrintControls backHref={`/journals/${journalId}`} />
      <PrintStyles />

      <header className="mb-8 border-b border-foreground pb-6">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight">
          {journal.name}
        </h1>
        {journal.description && (
          <p className="mt-1 text-[15px] text-muted-fg">
            {journal.description}
          </p>
        )}
        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
          <Fact label="Trades" value={String(trades.length)} />
          {trades.length > 0 && (
            <Fact
              label="Period"
              value={`${formatDate(trades[0].date)} – ${formatDate(trades[trades.length - 1].date)}`}
            />
          )}
          <Fact label="Net P&L" value={formatSignedCurrency(net, currency)} />
        </dl>
      </header>

      {trades.length === 0 ? (
        <p className="text-sm text-muted-fg">No trades in this journal.</p>
      ) : (
        <div className="space-y-10">
          {trades.map((t) => (
            <TradeBlock key={t.id} trade={t} />
          ))}
        </div>
      )}
    </main>
  );
}

// A label with its value below
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-fg">{label}</dt>
      <dd className={`mt-0.5 text-[15px] font-medium ${ALIGNED_DIGITS}`}>
        {value}
      </dd>
    </div>
  );
}

const quantity = new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 });

const ALIGNED_DIGITS = "[font-variant-numeric:tabular-nums]";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function TradeBlock({ trade }: { trade: Trade }) {
  const meta = [
    formatDate(trade.date),
    trade.title ? trade.symbol : null, // without title, the title already is the symbol
    cap(trade.direction),
    cap(trade.result),
  ]
    .filter(Boolean)
    .join(" · ");
  const levels = [
    trade.entry_price != null && `Entry ${quantity.format(trade.entry_price)}`,
    trade.exit_price != null && `Exit ${quantity.format(trade.exit_price)}`,
    trade.quantity != null && `Qty ${quantity.format(trade.quantity)}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article>
      <header className="flex items-start justify-between gap-6 rounded-md bg-surface-alt px-4 py-3 break-after-avoid [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
        <div className="min-w-0">
          <h2 className="text-base font-semibold leading-snug">
            {getTradeDisplayTitle(trade)}
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-fg">{meta}</p>
          {levels && (
            <p className={`mt-0.5 text-[13px] text-muted-fg ${ALIGNED_DIGITS}`}>
              {levels}
            </p>
          )}
        </div>
        <p className={`shrink-0 text-lg font-semibold ${ALIGNED_DIGITS}`}>
          {formatSignedCurrency(trade.profit, trade.currency)}
        </p>
      </header>

      {trade.notes && !isEmptyNoteContent(trade.notes) && (
        <div
          className="tiptap mt-4 border-l-2 border-border pl-4 [&_img]:block [&_img]:h-auto [&_img]:max-h-[240mm] [&_img]:w-auto [&_img]:max-w-full [&_img]:break-inside-avoid"
          dangerouslySetInnerHTML={{ __html: wrapImagesForPrint(trade.notes) }}
        />
      )}
    </article>
  );
}
