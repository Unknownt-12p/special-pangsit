import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Special Pangsit - Bukan Tempat Nongkrong Biasa",
  description:
    "Pangsit lembut, chili oil medok, dan pedas yang bisa kamu atur. Pesan mudah langsung via WhatsApp outlet Special Pangsit.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${plusJakartaSans.variable} scroll-smooth`}
    >
      <body className="min-h-screen font-sans bg-brand-cream text-brand-dark antialiased selection:bg-brand-red selection:text-brand-cream">
        {children}
      </body>
    </html>
  );
}
