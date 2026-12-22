import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Capital Trust Real Estate | Division Manager",
  description: "Private Division Manager CRM, Deals (0.75%), Team & Monthly Evaluation",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
