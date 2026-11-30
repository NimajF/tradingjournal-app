import { Trade } from "@/lib/types/trade";
import { formatDate } from "@/lib/utils/format";

function Figure({
  value,
  signClass,
}: {
  value: React.ReactNode;
  signClass?: string;
}) {
  if (typeof value !== "string" && typeof value !== "number")
    return <>{value}</>;
  const m = String(value).match(/^([+-]?)([^\d]*)([\d.,]+)([^\d]*)$/);
  if (!m) return <>{value}</>;
  const [, sign, pre, digits, post] = m;
  return (
    <>
      {sign && <span className={signClass ?? "figure-affix"}>{sign}</span>}
      {pre && <span className="figure-affix">{pre}</span>}
      {digits}
      {post && <span className="figure-affix ml-px">{post}</span>}
    </>
  );
}

const colorMap = {
  profit: "text-profit",
  loss: "text-loss",
  zero: "text-foreground",
};

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

function Stat({
  label,
  figure,
  signClass,
  meta,
  children,
}: {
  label: string;
  figure: React.ReactNode;
  signClass?: string;
  meta: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="min-w-0 px-3.5 py-3.5 sm:px-5.5 sm:py-4.5 not-first:border-l not-first:border-border-muted">
      <dt className="text-[12.5px] text-muted-fg">{label}</dt>
      <dd className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <b
          data-slot="metric-value"
          className="text-lg sm:text-2xl font-semibold leading-[1.15] tracking-tight text-foreground [font-variant-numeric:tabular-nums]"
        >
          <Figure value={figure} signClass={signClass} />
        </b>
        <span className="sr-only sm:not-sr-only text-[12.5px] text-muted-fg">
          {meta}
        </span>
      </dd>
      {children}
    </div>
  );
}

export default function StatsSection({ trades }: { trades: Trade[] }) {
  const totalTrades = trades.length;

  const wins = trades.filter((t) => t.result === "win").length;
  const losses = trades.filter((t) => t.result === "loss").length;
  const breakevens = totalTrades - wins - losses;
  const totalProfit = trades.reduce((sum, t) => sum + t.profit, 0);
  const winRate = totalTrades === 0 ? 0 : (wins / totalTrades) * 100;
  const firstDate =
    totalTrades === 0
      ? null
      : trades.reduce(
          (min, t) => (t.date < min ? t.date : min),
          trades[0].date,
        );

  const profitStatus: "profit" | "loss" | "zero" =
    totalProfit === 0 ? "zero" : totalProfit > 0 ? "profit" : "loss";
  const profitSign =
    profitStatus === "loss" ? "-" : profitStatus === "profit" ? "+" : "";

  // Wins in green and losses in red, same as the table. Zero stays neutral.
  const record = (
    <>
      <span className={wins > 0 ? "text-profit" : undefined}>
        {plural(wins, "win")}
      </span>
      {", "}
      <span className={losses > 0 ? "text-loss" : undefined}>
        {plural(losses, "loss", "losses")}
      </span>
      {breakevens > 0 && `, ${plural(breakevens, "breakeven")}`}
    </>
  );

  return (
    <dl
      data-slot="journal-stats"
      className="mt-5 grid grid-cols-3 rounded-2xl border border-border bg-surface shadow-(--shadow-card)"
    >
      <Stat
        label="Trades"
        figure={totalTrades}
        meta={firstDate ? `since ${formatDate(firstDate)}` : "no trades yet"}
      />
      <Stat label="Win rate" figure={`${winRate.toFixed(0)}%`} meta={record} />
      <Stat
        label="Net P&L"
        figure={`${profitSign}$${Math.abs(totalProfit).toFixed(2)}`}
        signClass={colorMap[profitStatus]}
        meta="USD"
      />
    </dl>
  );
}
