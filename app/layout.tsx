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
  title: "PHARMACYWALA'S — Admin, Store & Delivery Portal",
  description:
    "Role-based operations portal for PHARMACYWALA'S owners, store managers, and delivery partners.",
  icons: {
    icon: "/icons/icon.webp",
    apple: "/icons/icon.webp",
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#F4F6F2",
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
        className="min-h-full flex flex-col bg-[#F4F6F2] text-[#202B26]"
      >
        <PortalProvider>{children}</PortalProvider>
      </body>
    </html>
  );
}
