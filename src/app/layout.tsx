import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Prompt Geliştirici - AI Destekli Prompt Mühendisliği",
  description: "Basit promptlarınızı profesyonel, ayrıntılı ve etkili hale getiren AI destekli araç. Detaylı, yaratıcı ve teknik modlarla prompt geliştirme.",
  keywords: ["prompt", "AI", "mühendislik", "geliştirme", "yapay zeka", "prompt optimization", "Turkish"],
  authors: [{ name: "Prompt Geliştirici" }],
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "Prompt Geliştirici - AI Destekli Prompt Mühendisliği",
    description: "Basit promptlarınızı profesyonel, ayrıntılı ve etkili hale getiren AI destekli araç",
    url: "https://chat.z.ai",
    siteName: "Prompt Geliştirici",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Prompt Geliştirici",
    description: "AI destekli prompt mühendisliği aracı",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
