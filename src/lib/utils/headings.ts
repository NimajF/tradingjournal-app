// Headings of whatever is mounted. The editor or the reader, never both.
// Skips empty ones, same as buildNewsletterToc, so index i matches toc[i].
export function getContentHeadings(): HTMLElement[] {
  const root = document.querySelector(".newsletter-edit, .newsletter-read");
  if (!root) return [];
  return [...root.querySelectorAll<HTMLElement>("h1, h2, h3")].filter((h) =>
    h.textContent?.trim(),
  );
}

export function getScrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if (overflowY === "auto" || overflowY === "scroll") return p;
  }
  return null;
}
