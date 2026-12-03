import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Background } from "@/components/layout/background";
import { MotionProvider } from "@/components/layout/motion-provider";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { Toaster } from "@/components/ui/toast";
import { siteConfig } from "@/config/site";
import { resume } from "@/content/resume";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Editorial accents: italic words in headings, years, figure numbers.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const { name, title: role, headline } = resume.profile;
const title = `${name} — ${role}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title,
  description: headline,
  authors: [{ name }],
  keywords: ["Senior Mobile Developer", "iOS", "Android", "Flutter", "Swift", "Kotlin", "Dart", name],
  alternates: { canonical: "./" },
  openGraph: {
    type: "profile",
    title,
    description: headline,
    url: "./",
    siteName: name,
    locale: siteConfig.locale,
  },
  twitter: { card: "summary_large_image", title, description: headline },
};

export const viewport: Viewport = {
  // Matches the dark-first Deep Navy background (see DEFAULT_THEME in lib/theme.ts).
  themeColor: "#050b14",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={siteConfig.locale}
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-svh overflow-x-clip">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-bg"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Background />
          <ScrollProgress />
          {children}
          <Toaster />
        </MotionProvider>
      </body>
    </html>
  );
}
