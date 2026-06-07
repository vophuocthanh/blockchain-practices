import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AgriChain Blockchain - Truy Xuất Nguồn Gốc Nông Sản",
  description:
    "Nền tảng Blockchain minh bạch cho chuỗi cung ứng nông nghiệp. Theo dõi hành trình sản phẩm từ nông trại đến bàn ăn.",
};

import { Web3Provider } from "@/components/blockchain/web3-provider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable, "dark")}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0b] text-white" suppressHydrationWarning>
        {/* Glassmorphism Background */}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/4 size-[600px] rounded-full bg-emerald-500/[0.03] blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 size-[500px] rounded-full bg-emerald-600/[0.02] blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[800px] rounded-full bg-gradient-to-br from-emerald-500/[0.02] via-transparent to-emerald-400/[0.01] blur-[150px]" />
        </div>
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}
