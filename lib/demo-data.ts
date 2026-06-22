import type { StoredAnalysis } from "@/lib/types";

export const demoAnalyses: StoredAnalysis[] = [
  {
    id: "demo-brand-sprint",
    createdAt: "2026-06-20T08:45:00.000Z",
    prospectName: "Atelier Noma — identité de marque",
    userProfession: "Designer de marque freelance",
    serviceType: "Sprint identité visuelle",
    proposedPrice: 1800,
    goal: "protect_margin",
    reportVersion: "offer_v1",
    inputPayload: {
      prospectName: "Atelier Noma — identité de marque",
      userProfession: "Designer de marque freelance",
      serviceType: "Sprint identité visuelle",
      clientNeed:
        "Créer une identité cohérente avant l’ouverture d’un atelier-boutique.",
      deliverables:
        "Direction créative, logo principal, palette, typographies et mini-guide d’utilisation.",
      estimatedHours: 32,
      estimatedCosts: 120,
      proposedPrice: 1800,
      clientBudget: 2000,
      currentProposal: "",
      lastClientMessage: "Nous aimons ton approche. Peux-tu détailler ce qui est inclus ?",
      goal: "protect_margin"
    },
    report: {
      reportVersion: "offer_v1",
      opportunityScore: 8.4,
      confidence: {
        level: "high",
        reason:
          "Le besoin, le budget, les livrables et le temps estimé sont suffisamment précis."
      },
      priceAnalysis: {
        proposedPrice: 1800,
        minimumPrice: 1550,
        recommendedPrice: 1950,
        ambitiousPrice: 2250,
        implicitHourlyRate: 53,
        estimatedCosts: 120,
        negotiationRoom:
          "Garde 1 950 EUR comme ancre. Si le budget bloque, retire le mini-guide ou limite les pistes créatives.",
        analysis:
          "Le prix envisagé est cohérent mais prudent au regard du périmètre. Le budget annoncé permet de recommander 1 950 EUR sans dépasser le repère client.",
        assumptions: [
          "32 heures de travail estimées.",
          "Deux séries de retours maximum.",
          "Les droits d’usage étendus seront précisés séparément.",
          "Aucun tarif de marché externe n’a été utilisé."
        ]
      },
      quoteDiagnostic: {
        strengths: [
          "Le besoin est lié à une échéance commerciale claire.",
          "Les livrables principaux sont identifiés.",
          "Le budget client est compatible avec une offre bien cadrée."
        ],
        weaknesses: [
          "La proposition actuelle n’explique pas encore le déroulé du sprint.",
          "Les droits d’usage et le nombre de pistes ne sont pas précisés."
        ],
        scopeRisks: [
          "Demandes de déclinaisons non prévues.",
          "Allers-retours illimités sur le logo."
        ],
        missingInformation: [
          "Date d’ouverture exacte.",
          "Personne responsable de la validation finale."
        ]
      },
      improvedProposal:
        "Proposition commerciale — Atelier Noma\n\nVotre besoin\nCréer une identité reconnaissable et cohérente avant l’ouverture de l’atelier-boutique.\n\nMa recommandation\nUn sprint d’identité visuelle concentré sur les éléments nécessaires au lancement.\n\nLivrables\n• Direction créative\n• Logo principal\n• Palette et typographies\n• Mini-guide d’utilisation\n• Deux séries de retours\n\nInvestissement\n1 950 EUR\n\nProchaine étape\nValidation du périmètre et lancement après acompte.",
      clientReply:
        "Bonjour,\n\nMerci pour ton message. La proposition inclut la direction créative, le logo principal, la palette, les typographies, un mini-guide et deux séries de retours. Le budget recommandé est de 1 950 EUR.\n\nSi ce cadre te convient, je peux t’envoyer le calendrier détaillé et bloquer le démarrage.\n\nBien à toi,",
      objectionResponses: [
        {
          objection: "Peux-tu rester à 1 800 EUR ?",
          response:
            "Oui, en retirant le mini-guide d’utilisation ou en limitant la phase créative à une seule direction. Je préfère ajuster le périmètre plutôt que réduire le soin apporté au résultat."
        },
        {
          objection: "Nous voulons plus de déclinaisons.",
          response:
            "Je peux les ajouter sous forme d’option afin de garder le périmètre principal lisible et le calendrier réaliste."
        },
        {
          objection: "Nous devons réfléchir.",
          response:
            "Bien sûr. Souhaites-tu surtout valider le budget, le calendrier ou les livrables ? Je peux préciser le point qui bloque la décision."
        }
      ],
      actionPlan: [
        "Ajoute le déroulé du sprint et les deux points de validation.",
        "Précise le nombre de pistes et de séries de retours.",
        "Présente 1 950 EUR comme offre recommandée.",
        "Prépare une option à 1 800 EUR avec périmètre réduit.",
        "Envoie la réponse et propose une date de lancement."
      ],
      finalVerdict: {
        status: "raise_price",
        headline: "Remonte légèrement le prix et cadre les retours",
        summary:
          "L’opportunité est solide. Le principal risque vient d’un périmètre créatif encore trop ouvert.",
        nextMove:
          "Envoie la proposition à 1 950 EUR avec une option plus légère à 1 800 EUR."
      }
    }
  },
  {
    id: "demo-consulting-audit",
    createdAt: "2026-06-18T13:20:00.000Z",
    prospectName: "Nova Conseil — audit acquisition",
    userProfession: "Consultante marketing indépendante",
    serviceType: "Audit acquisition et plan 90 jours",
    proposedPrice: 1250,
    goal: "sign_fast",
    reportVersion: "offer_v1",
    report: {
      reportVersion: "offer_v1",
      opportunityScore: 7.6,
      confidence: {
        level: "medium",
        reason:
          "Le besoin et le périmètre sont clairs, mais aucun budget client n’a été communiqué."
      },
      priceAnalysis: {
        proposedPrice: 1250,
        minimumPrice: 1050,
        recommendedPrice: 1350,
        ambitiousPrice: 1550,
        implicitHourlyRate: 58,
        estimatedCosts: 90,
        negotiationRoom:
          "Tu peux conserver 1 350 EUR et proposer un audit sans atelier de restitution si le budget est inférieur.",
        analysis:
          "Le prix envisagé laisse peu de place aux échanges et à la restitution. Une recommandation à 1 350 EUR protège mieux le temps prévu.",
        assumptions: [
          "20 heures de travail estimées.",
          "Un atelier de restitution de 90 minutes.",
          "Aucun tarif de marché externe n’a été utilisé."
        ]
      },
      quoteDiagnostic: {
        strengths: [
          "Le résultat attendu est concret : priorités et plan 90 jours.",
          "La mission peut être livrée dans un format court."
        ],
        weaknesses: [
          "Le prix actuel ne distingue pas audit et accompagnement.",
          "Les accès et données nécessaires ne sont pas listés."
        ],
        scopeRisks: [
          "Demandes d’exécution après l’audit.",
          "Données incomplètes au démarrage."
        ],
        missingInformation: ["Budget disponible.", "Canaux prioritaires à analyser."]
      },
      improvedProposal:
        "Proposition commerciale — Nova Conseil\n\nObjectif\nIdentifier les freins d’acquisition et construire un plan d’action priorisé sur 90 jours.\n\nLivrables\n• Audit des canaux actuels\n• Synthèse des opportunités\n• Plan 90 jours priorisé\n• Atelier de restitution de 90 minutes\n\nInvestissement\n1 350 EUR\n\nProchaine étape\nValidation des accès, du calendrier et de la date de restitution.",
      clientReply:
        "Bonjour,\n\nMerci pour les éléments transmis. Je te propose un audit complet avec un plan d’action priorisé et un atelier de restitution pour 1 350 EUR.\n\nSi le périmètre te convient, nous pouvons valider les accès nécessaires et fixer la date de restitution.\n\nBien à toi,",
      objectionResponses: [
        {
          objection: "Notre budget est limité.",
          response:
            "Je peux proposer une version à périmètre réduit sans atelier de restitution. Tu gardes ainsi le diagnostic et le plan d’action, avec un budget plus contenu."
        },
        {
          objection: "Peux-tu aussi exécuter le plan ?",
          response:
            "Oui, mais je préfère le chiffrer dans une seconde phase après l’audit, lorsque les priorités et la charge réelle seront connues."
        }
      ],
      actionPlan: [
        "Liste les accès et données attendus avant démarrage.",
        "Sépare clairement audit et exécution.",
        "Passe le prix recommandé à 1 350 EUR.",
        "Ajoute une option sans atelier de restitution.",
        "Envoie la proposition avec deux créneaux de lancement."
      ],
      finalVerdict: {
        status: "send",
        headline: "La proposition peut partir",
        summary:
          "Le besoin est suffisamment précis. Le prix doit simplement intégrer la restitution et les limites de mission.",
        nextMove:
          "Envoie la version à 1 350 EUR et propose une option allégée si le budget bloque."
      }
    }
  }
];
