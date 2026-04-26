import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Open Belfast — Civic Intelligence Platform",
  description:
    "Postcode-based civic intelligence for Belfast. Safety scores, business viability, and service gap analysis.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
