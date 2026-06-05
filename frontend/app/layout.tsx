import type { Metadata } from "next";
import Script from "next/script";
import "./styles/globals.css";

export const metadata: Metadata = {
  title: "SaaS Admin Dashboard",
  description: "Django, Next.js, and MySQL SaaS admin dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      </body>
    </html>
  );
}
