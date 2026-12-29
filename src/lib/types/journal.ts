import { TradeRow } from "./trade";
export type Journal = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  is_favorite: boolean;
  icon: string | null; // key from ENTITY_ICONS
  icon_color: string | null; // key from ICON_COLORS
  created_at: string;
};
export type JournalWithTradeCount = Journal & {
  trade_count: number;
  wins: number;
  losses: number;
  breakevens: number;
  last_trade_date: string | null;
  /** Every symbol traded in the journal, most traded first. */
  symbols: string[];
};

export type JournalsListProps = {
  journals: JournalWithTradeCount[];
};

export type CreateJournalInput = {
  name: string;
  description?: string | null;
  icon?: string | null;
  icon_color?: string | null;
};

export type UpdateJournalInput = {
  name?: string;
  description?: string | null;
  is_favorite?: boolean;
  icon?: string | null;
  icon_color?: string | null;
};

export type JournalClientPops = {
  trades: TradeRow[];
  journalId: string;
  journalName: string;
  description: string | null;
  isFavorite: boolean;
  icon: string | null;
  iconColor: string | null;
};

// Only what the sidebar reads. Pick copies these fields from Journal, so their types can't drift
export type SidebarJournal = Pick<
  Journal,
  "id" | "name" | "icon" | "icon_color" | "is_favorite"
>;
