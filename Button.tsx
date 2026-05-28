import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "내부 예약 시스템",
  description: "날짜별 선생님 예약 가능 시간 관리 앱",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
