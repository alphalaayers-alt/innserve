import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "InnServe | Restaurant POS & Management Software",
  description:
    "Explore InnServe POS for restaurants, bars and cafés. Manage table QR orders, kitchen tickets, menus, split payments, staff shifts and sales reports.",
  icons: {
    icon: "/innserve-logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-black text-white">{children}</body>
    </html>
  );
}
