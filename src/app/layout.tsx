import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./components/Layout/ThemeProvider";
import { InlineScript } from "./components/Layout/InlineScript";
import { APP_NAME } from "@/lib/constants/app";
import { DEFAULT_COLOR_THEME, THEME_IDS } from "@/lib/constants/themes";
import { RESULT_COLORS_KEY } from "@/lib/constants/resultColors";

// Geist for the whole UI. It's a variable font, so any weight works (like 450).
// It's already tight, so no negative letter-spacing like we had with Inter.
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

// Only for numbers that need to line up in a column.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME}: Document your trades and analysis`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "A private workspace to log trades, write your analysis, and organize it across journals and newsletters. Free to use, with no broker connection required.",
};

// Runs before hydration so there's no flash of the wrong theme. Unknown palette
// ids fall back to the default, and the old `skin` key gets removed.
// The last lines repeat applyResultColors because a string can't import it.
const themeScript = `
try {
  var t = localStorage.getItem('theme');
  var dark = t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches);
  if (dark) document.documentElement.classList.add('dark');
  var ids = ${JSON.stringify(THEME_IDS)};
  var ct = localStorage.getItem('color-theme');
  document.documentElement.setAttribute('data-theme', ids.indexOf(ct) === -1 ? '${DEFAULT_COLOR_THEME}' : ct);
  localStorage.removeItem('skin');
  var rc = JSON.parse(localStorage.getItem('${RESULT_COLORS_KEY}') || '{}');
  for (var m in rc) for (var k in rc[m])
    document.documentElement.style.setProperty('--user-' + k + '-' + m, rc[m][k]);
} catch(e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${geistMono.variable} h-full`}
    >
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body className="antialiased bg-background text-foreground">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
