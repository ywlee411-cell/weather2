import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '주간 날씨',
  description: '기상청 단기예보 주간 날씨',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
