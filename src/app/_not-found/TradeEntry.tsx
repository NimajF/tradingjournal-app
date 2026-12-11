"use client";

import { usePathname } from "next/navigation";
import TradeResultBadge from "@/app/components/TradeResultBadge";
import styles from "./not-found.module.css";

export default function TradeEntry() {
  const path = usePathname();

  return (
    <figure className={styles.entry} aria-label="Journal entry for this page">
      <div className={styles.entryRow}>
        <TradeResultBadge result="loss" />
        <span className={styles.symbol} title={path}>
          {path}
        </span>
        <span className={styles.pnl}>−$404.00</span>
      </div>
      <figcaption className={styles.note}>
        Chased a link that never printed
      </figcaption>
    </figure>
  );
}
