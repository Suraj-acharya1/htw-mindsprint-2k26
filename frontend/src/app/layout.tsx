import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HTW — You Know How Things Work",
  description:
    "Learn how frontend, RAG and AI tools work with interactive node maps, a cited tutor that admits when it doesn't know, and quizzes. Your own notes workspace is included.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap"
          rel="stylesheet"
        />
        <style>{`
          :root {
            --font-inter: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            --font-newsreader: 'Newsreader', Georgia, serif;
            --font-jetbrains-mono: 'JetBrains Mono', ui-monospace, monospace;
          }
        `}</style>
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
