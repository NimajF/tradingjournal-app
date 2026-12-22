import ExcelJS from "exceljs";
import type { NextRequest } from "next/server";
import { getTrades } from "@/app/actions/trade";
import { getJournalById } from "@/app/actions/journal";
import { extractImageUrls } from "@/lib/utils/noteText";
import { APP_NAME } from "@/lib/constants/app";
import type { Trade } from "@/lib/types/trade";

type Ctx = { params: Promise<{ journalId: string }> };

// ExcelJS converts dates using UTC, so build them with Date.UTC or the day
// can shift depending on the server's timezone.
function dateKeyToExcelDate(key: string): Date {
  const [y, m, d] = key.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

// Header values must be ASCII, the real name goes in filename* (RFC 5987).
function contentDisposition(baseName: string): string {
  const ascii =
    baseName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "") || "journal";
  return `attachment; filename="${ascii}.xlsx"; filename*=UTF-8''${encodeURIComponent(baseName)}.xlsx`;
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { journalId } = await params;
  const [{ data, error }, { data: journal }] = await Promise.all([
    getTrades(journalId, { withNotes: true }),
    getJournalById(journalId),
  ]);
  if (!journal) return new Response("Journal not found", { status: 404 });
  if (error) return new Response("Could not load trades", { status: 500 });

  // Oldest first, like the PDF. "YYYY-MM-DD" sorts as plain text.
  const trades = [...(data as Trade[])].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const images = trades.map((t) => extractImageUrls(t.notes));
  const maxImages = Math.max(0, ...images.map((urls) => urls.length));

  const wb = new ExcelJS.Workbook();
  wb.creator = APP_NAME;
  // Row 1 has the totals, the header goes in row 2.
  const HEADER_ROW = 2;
  const firstDataRow = HEADER_ROW + 1;
  const lastDataRow = HEADER_ROW + trades.length;

  const ws = wb.addWorksheet("Trades", {
    views: [{ state: "frozen", ySplit: HEADER_ROW }], // totals + header stay put
  });

  type ColumnDef = {
    header: string;
    key: string;
    width: number;
    style?: Partial<ExcelJS.Style>;
  };
  const columns: ColumnDef[] = [
    { header: "Date", key: "date", width: 12, style: { numFmt: "yyyy-mm-dd" } },
    { header: "Symbol", key: "symbol", width: 12 },
    { header: "Side", key: "direction", width: 8 },
    { header: "Entry", key: "entry", width: 12 },
    { header: "Exit", key: "exit", width: 12 },
    { header: "Qty", key: "qty", width: 10 },
    // Real numbers so Excel can sum and sort them, losses show in red.
    {
      header: "P&L",
      key: "profit",
      width: 12,
      style: { numFmt: "#,##0.00;[Red]-#,##0.00" },
    },
    { header: "Currency", key: "currency", width: 12 },
    { header: "Result", key: "result", width: 11 },
    { header: "Mental state", key: "mind", width: 16 },
    // One column per image, as many as the trade with most images needs.
    ...Array.from({ length: maxImages }, (_, i) => ({
      header: `Image ${i + 1}`,
      key: `img${i}`,
      width: 11,
    })),
  ];

  // ExcelJS would write `header` into row 1 (the totals), so we leave it out
  // here and write the header to row 2 by hand.
  ws.columns = columns.map(({ key, width, style }) => ({ key, width, style }));
  const headerRow = ws.getRow(HEADER_ROW);
  headerRow.values = columns.map((c) => c.header);
  headerRow.font = { bold: true };

  trades.forEach((t, rowIdx) => {
    const row = ws.addRow({
      date: dateKeyToExcelDate(t.date),
      symbol: t.symbol,
      direction: t.direction,
      entry: t.entry_price,
      exit: t.exit_price,
      qty: t.quantity,
      profit: t.profit,
      currency: t.currency,
      result: t.result,
      mind: t.trade_type,
    });
    images[rowIdx].forEach((url, i) => {
      const cell = row.getCell(`img${i}`);
      cell.value = { text: `Image ${i + 1}`, hyperlink: url };
      cell.font = { color: { argb: "FF0563C1" }, underline: true };
    });
  });

  if (trades.length > 0) {
    const net = trades.reduce((sum, t) => sum + t.profit, 0);
    const col = ws.getColumn("profit").letter; // not a hardcoded "G"
    const label = ws.getRow(1).getCell("qty"); // the cell left of the figure
    label.value = "Net P&L";
    label.font = { bold: true };
    label.alignment = { horizontal: "right" };
    const figure = ws.getRow(1).getCell("profit"); // number format comes from the column
    // A real formula so it updates if the user edits a row. `result` is the cached value.
    figure.value = {
      formula: `SUM(${col}${firstDataRow}:${col}${lastDataRow})`,
      result: net,
    };
    figure.font = { bold: true };
  }

  ws.autoFilter = {
    from: { row: HEADER_ROW, column: 1 },
    to: { row: lastDataRow, column: ws.columnCount }, // header + data, not the totals row
  };

  const buffer = await wb.xlsx.writeBuffer();
  return new Response(new Uint8Array(buffer as ArrayBuffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": contentDisposition(`${journal.name} - trades`),
      "Cache-Control": "no-store", // personal data, don't let a proxy cache it
    },
  });
}
