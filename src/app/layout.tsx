import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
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
  title: "FileMaster AI - All-in-One File Optimization Tool",
  description: "Professional file optimization website with image resizing, PAN card resizing, PDF compression, and batch file optimization tools. Fast, secure, and entirely client-side.",
  keywords: ["FileMaster AI", "file optimization", "image resizing", "PAN card", "PDF compression", "batch processing", "Next.js", "Tailwind CSS"],
  authors: [{ name: "FileMaster AI Team" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "FileMaster AI - All-in-One File Optimization",
    description: "Professional file optimization tools for images and PDFs. Fast, secure, and entirely client-side.",
    url: "https://filemaster.ai",
    siteName: "FileMaster AI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FileMaster AI - All-in-One File Optimization",
    description: "Professional file optimization tools for images and PDFs. Fast, secure, and entirely client-side.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="min-h-screen flex flex-col">
            {children}
          </div>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
