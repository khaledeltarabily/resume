import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Background } from "@/components/layout/background";
import { MotionProvider } from "@/components/layout/motion-provider";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { siteConfig } from "@/config/site";
import { resume } from "@/content/resume";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const { name, roles, headline } = resume.profile;
const title = `${name} — ${roles[0]}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title,
  description: headline,
  authors: [{ name }],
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f3" },
    { media: "(prefers-color-scheme: dark)", color: "#07070c" },
  ],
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
        </MotionProvider>
      </body>
    </html>
  );
}
