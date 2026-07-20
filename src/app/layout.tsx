import type { Metadata } from "next";
import "./globals.css";
import { getBranding } from "@/lib/branding";

export const metadata: Metadata = {
  title: "Student Academic Portal",
  description: "View your academic records securely, anytime.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { schoolName } = getBranding();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased text-slate-800" data-school={schoolName}>
        {children}
      </body>
    </html>
  );
}
