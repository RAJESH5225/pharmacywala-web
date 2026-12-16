import type { Metadata } from "next";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F5F6F8] text-[#181920]">
        <PortalProvider>{children}</PortalProvider>
      </body>
    </html>
  );
}
