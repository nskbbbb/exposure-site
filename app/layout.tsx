import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "vnrdates.com — Find your people",
  description:
    "A student community for friendship, shared interests and age-appropriate connections.",
  applicationName: "vnrdates.com",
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
