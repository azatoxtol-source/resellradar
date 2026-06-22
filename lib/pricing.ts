import type { PricingPlan } from "@/lib/types";

export const pricingPlans: PricingPlan[] = [
  {
    key: "free",
    name: "Gratuit",
    price: "0 EUR",
    cadence: "par mois",
    description: "Pour tester OffrePilot sur tes prochaines demandes clients.",
    features: [
      "3 opportunités chaque mois",
      "Rapport commercial complet",
      "Historique sauvegardé",
      "Proposition et réponse client à copier",
      "Aucune carte bancaire"
    ]
  },
  {
    key: "pro",
    name: "Pro",
    price: "19 EUR",
    cadence: "par mois",
    description: "Pour les freelances et indépendants qui vendent régulièrement leurs prestations.",
    features: [
      "30 opportunités chaque mois",
      "Analyse du prix et du périmètre",
      "Réponses aux objections",
      "Historique complet par compte",
      "Quota remis à zéro chaque mois"
    ],
    highlighted: true
  }
];
