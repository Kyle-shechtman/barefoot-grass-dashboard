import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Barefoot Grass Dashboard",
  description: "Live performance metrics for Barefoot Grass lawn care company",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
