import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "TitipTin",
  description:
    "Aplikasi web responsif untuk koordinasi titip makanan dan minuman di tempat kerja.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html data-scroll-behavior="smooth" lang="id">
      <body>{children}</body>
    </html>
  );
}
