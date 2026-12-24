import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PortalProvider } from "@/lib/portal-store";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PharmacyWala — Admin, Store & Delivery Portal",
  description:
    "Role-based operations portal for PharmacyWala owners, store managers, and delivery partners.",
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#FAF5DC",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased light`}
    >
      <head>
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="darkreader-lock" />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#FAF5DC] text-[#1B1A18]"
      >
        <PortalProvider>{children}</PortalProvider>
      </body>
    </html>
  );
}
