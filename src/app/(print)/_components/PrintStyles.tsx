// Print rules shared by every printable page.
// The global html h-full and body min-h-dvh break pagination on paper (blank
// extra page, images cut in half), so here they go back to auto height.
export default function PrintStyles() {
  return (
    <style>{`
      @page { margin: 14mm; }
      @media print {
        html, body {
          height: auto !important;
          min-height: 0 !important;
          background: none !important;
        }
        body { display: block !important; }
        .print-figure {
          display: block;
          break-inside: avoid;
          page-break-inside: avoid;
        }
        /* keep a caption like "FOTO:" on the same page as its image */
        :is(p, h1, h2, h3):has(+ .print-figure) {
          break-after: avoid;
        }
      }
    `}</style>
  );
}
