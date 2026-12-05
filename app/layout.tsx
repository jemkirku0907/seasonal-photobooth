import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SeasonThemeProvider } from "@/hooks/useSeasonTheme";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lumina Booth — Seasonal Photobooth",
  description:
    "Privacy-first, seasonal web photobooth with Apple-inspired glass UI, Couple Half-Heart mode, real-time filters, and MediaPipe face-tracked stickers.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
      <body className="font-sans antialiased selection:bg-[var(--theme-primary)] selection:text-white">
        <SeasonThemeProvider>{children}</SeasonThemeProvider>
      </body>
    </html>
  );
}
