import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SPORTVERSE",
  description: "One world. Every sport. One community."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
