import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/lib/site";
import { Footer, Header, TabBar } from "@/components/shell";

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export const metadata: Metadata = { title: `${site.name} - ${site.slogan}`, description: "정치 현안의 내일을 무료 포인트로 예보하고, 얼마나 잘 맞혔는지 겨루는 참여 플랫폼" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <head><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" /></head>
      <body><Header />{children}<Footer /><TabBar /></body>
    </html>
  );
}
