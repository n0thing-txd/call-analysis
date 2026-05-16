import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "通话智能分析与人员画像 Demo",
  description: "客服/销售录音通话文本智能分析 Demo 系统"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
