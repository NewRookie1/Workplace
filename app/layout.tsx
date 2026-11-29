import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Swasthara | Management Workspace",
  description: "Daily work, risk and finance trackers.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
