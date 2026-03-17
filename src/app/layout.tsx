import type { Metadata } from "next";

import "./globals.css";

import { AppProviders } from "./providers";

export const metadata: Metadata = {
  title: "Axis Connect",
  description: "Production-grade B2B marketplace scaffold for customers, vendors, admins, and employees.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}