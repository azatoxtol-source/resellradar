import type { Metadata } from "next";
import "./globals.css";
import { BetaBanner } from "@/components/beta-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: {
    default: "ResellRadar - Analyse et optimisation d’annonces",
    template: "%s | ResellRadar"
  },
  description:
    "Analyse tes articles, trouve le bon prix et génère une annonce optimisée à partir des informations que tu fournis."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased">
        <SiteNav />
        <BetaBanner />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
