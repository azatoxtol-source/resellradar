import type { Metadata } from "next";
import "./globals.css";
import { BetaBanner } from "@/components/beta-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: {
    default: "OffrePilot - Prix, devis et réponses clients",
    template: "%s | OffrePilot"
  },
  description:
    "Fixe ton prix, améliore ton devis et génère une réponse client prête à envoyer."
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
