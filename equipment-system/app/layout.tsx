import type { Metadata } from "next"
import localFont from "next/font/local"
import "./globals.css"
import { MotionProvider } from "@/components/motion-provider"
import { siteConfig } from "@/lib/site"

// Headlines and titles
const esbuild = localFont({
  src: "./fonts/ESBuild-Semibold.otf",
  weight: "600",
  variable: "--font-esbuild",
  display: "swap",
})

// Subtitles and all other text
const sfPro = localFont({
  src: "./fonts/SFProDisplay-Medium.otf",
  weight: "500",
  variable: "--font-sf",
  display: "swap",
})

export const metadata: Metadata = {
  title: `${siteConfig.name} | Equipment Borrowing & Inventory`,
  description: siteConfig.description,
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${esbuild.variable} ${sfPro.variable} bg-brand-offwhite font-sans text-brand-ink antialiased`}
      >
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  )
}
