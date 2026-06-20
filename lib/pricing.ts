import type { PricingPlan } from "@/lib/types";

export const pricingPlans: PricingPlan[] = [
  {
    key: "free",
    name: "Gratuit",
    price: "0 EUR",
    cadence: "par mois",
    description: "Pour tester ResellRadar sur tes prochains articles.",
    features: [
      "3 analyses chaque mois",
      "Rapport IA complet",
      "Historique sauvegardé",
      "Titres et descriptions prêts à copier",
      "Aucune carte bancaire"
    ]
  },
  {
    key: "pro",
    name: "Pro",
    price: "12,90 EUR",
    cadence: "par mois",
    description: "Pour vendeurs réguliers, friperies et petits catalogues.",
    features: [
      "50 analyses chaque mois",
      "Objectif vente rapide ou marge maximale",
      "Historique complet par compte",
      "Rapports IA prêts à copier",
      "Quota remis à zéro chaque mois"
    ],
    highlighted: true
  }
];
