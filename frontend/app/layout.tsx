import type { Metadata } from "next"
import { IBM_Plex_Mono, Inter, Literata } from "next/font/google"
import Script from "next/script"

import { THEME_INIT_SCRIPT } from "@/lib/theme"

import "./globals.css"

// Inter carries the UI at small sizes and gives us a real 400–700 weight ramp;
// Literata keeps the archive/reading character for headings and message bodies.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
})

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
  display: "swap",
})

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Jistory",
  description: "Local-first AI conversation memory",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${literata.variable} ${plexMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-background font-sans text-foreground">
        <Script
          id="jistory-theme"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
        {children}
      </body>
    </html>
  )
}
