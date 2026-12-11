import Link from "next/link";
import styles from "./_not-found/not-found.module.css";
import NotFoundTitle from "./_not-found/NotFoundTitle";
import TradeEntry from "./_not-found/TradeEntry";

// Always dark Terminal, like the landing, whatever palette the visitor picked.
export default function NotFound() {
  return (
    <div className={`dark ${styles.overlay}`} data-theme="terminal">
      <NotFoundTitle />
      <main className={styles.content}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.lede}>
          The link you followed is broken, or the page was moved or deleted.
        </p>
        <nav className={styles.actions} aria-label="Leave this page">
          <Link href="/journals" className="btn btn-primary btn-cta">
            Back to journal
          </Link>
          <Link href="/" className="btn btn-muted">
            Go home
          </Link>
        </nav>
        <TradeEntry />
      </main>
    </div>
  );
}
