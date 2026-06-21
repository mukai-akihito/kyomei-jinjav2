import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KYOMEI JINJA - Emotion Observatory",
  description: "社会の集合意識を星空として観測する、サイバースピリチュアルな神社。",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
