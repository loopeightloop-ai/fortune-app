import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '本格恋愛鑑定',
  description: '占い師専用 本格恋愛鑑定ツール',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@300;400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-gray-800 antialiased">{children}</body>
    </html>
  );
}
