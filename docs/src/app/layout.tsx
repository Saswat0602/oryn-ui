import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import "./globals.css"
import { ThemeProvider } from "@/components/ThemeProvider"
import { Header } from "@/components/header"
import { SiteFooter } from "@/components/SiteFooter"
import { JsonLd } from "@/components/JsonLd"
import { docsThemeStartup } from "@/lib/theme-startup"
import { siteConfig } from "@/lib/site-config"
import { BASE_KEYWORDS, buildSiteStructuredData } from "@/lib/seo"

const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
})

const jetbrainsMono = localFont({
  src: "../fonts/jetbrains-mono-latin.woff2",
  weight: "100 800",
  variable: "--font-mono",
  display: "swap",
})

const DEFAULT_TITLE = `${siteConfig.fullName} — React & Tailwind CSS Component Library`
const DEFAULT_DESCRIPTION =
  "ORYN UI (oryn-ui) is a modern, lightweight React component library with 75+ accessible, customizable Tailwind CSS & TypeScript UI components, hooks, and AI interface primitives."

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${siteConfig.fullName}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: siteConfig.fullName,
  keywords: [...BASE_KEYWORDS],
  authors: [
    { name: "Saswat Ranjan Mohanty", url: "https://github.com/Saswat0602" },
    { name: `${siteConfig.fullName} Team`, url: siteConfig.url },
  ],
  creator: siteConfig.fullName,
  publisher: siteConfig.fullName,
  category: "technology",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: siteConfig.url,
    siteName: siteConfig.fullName,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ??
      "vGcGNQOzNl1RsCIwvfw2Tn3GybcK8y2NNGe8GRswSNs",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: docsThemeStartup }} /></head>
      <body className={`${inter.className} antialiased`}>
        <JsonLd data={buildSiteStructuredData()} />
        <ThemeProvider defaultTheme="dark">
          <div className="relative flex min-h-screen flex-col bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary">
            {/* Subtle clean ambient lighting */}
            <div className="fixed inset-0 -z-10 pointer-events-none">
              <div className="absolute inset-0 bg-background" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-gradient-to-b from-primary/10 via-primary/5 to-transparent blur-3xl opacity-60 dark:opacity-40" />
              <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:24px_24px] opacity-40 dark:opacity-25" />
            </div>

            <Header />
            <main className="flex-1 relative pt-14">
              {children}
            </main>
            <SiteFooter />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
