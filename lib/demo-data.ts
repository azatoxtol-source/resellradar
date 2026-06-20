import type { StoredAnalysis } from "@/lib/types";

export const demoAnalyses: StoredAnalysis[] = [
  {
    id: "demo-ralph-lauren-shirt",
    createdAt: "2026-06-17T08:45:00.000Z",
    itemName: "Chemise Ralph Lauren vintage",
    itemType: "Chemise",
    brand: "Ralph Lauren",
    sizeLabel: "M",
    itemCondition: "Très bon état",
    category: "Vinted / chemises",
    currentPrice: 28,
    saleGoal: "margin",
    report: {
      globalScore: 8.2,
      price: {
        currentPrice: 28,
        competitiveRange: {
          min: 30,
          max: 38,
          rationale:
            "Fourchette basée sur des chemises Ralph Lauren vintage similaires avec marque visible, coton Oxford et coupe oversize."
        },
        fastSalePrice: 31,
        marginPrice: 36,
        analysis:
          "Ton prix actuel est légèrement sous la zone concurrentielle. Tu peux vendre vite à 31 EUR, mais viser 36 EUR reste réaliste si les photos montrent bien la coupe, l'étiquette et la matière."
      },
      optimizedTitle: "Chemise Ralph Lauren Oxford vintage - coupe oversize M - coton bleu",
      optimizedDescription:
        "À vendre : chemise Ralph Lauren Oxford vintage.\nTrès bon état général, col propre, boutons d'origine.\nCoton épais avec belle tenue, coupe oversize facile à porter ouverte ou rentrée.\nMesures conseillées : épaules, aisselle à aisselle, longueur et manches.\nEnvoi rapide et soigné.",
      weaknesses: [
        "Le titre actuel ne met pas assez vite Ralph Lauren, Oxford, coupe et taille.",
        "La description doit préciser matière, mesures et état du col.",
        "Le prix peut monter uniquement si les photos prouvent la qualité."
      ],
      competitorAnalysis: {
        summary:
          "Les concurrents proches se vendent mieux quand la marque et la coupe apparaissent dans le titre et que l'étiquette est visible.",
        priceSignals: [
          "Prix bas observé : 30 EUR pour une annonce simple.",
          "Prix haut défendable : 38 EUR avec photos propres et mesures.",
          "Au-dessus de 36 EUR, la preuve visuelle devient obligatoire."
        ],
        positioningGaps: [
          "Ton annonce peut se différencier par le mot-clé Oxford.",
          "Ajoute les mesures pour rassurer les acheteurs entre deux tailles.",
          "Utilise une photo portée pour montrer la coupe oversize."
        ],
        userProvidedSignals: [
          "Annonce similaire 32 EUR, bon état, peu de détails.",
          "Concurrent 38 EUR, meilleure photo d'étiquette."
        ]
      },
      photoAdvice: {
        wornPhoto: "Photo portée ou sur cintre, chemise fermée puis ouverte, pour montrer la coupe.",
        labelPhoto: "Étiquette Ralph Lauren et taille en gros plan.",
        flawsPhoto: "Col, poignets et dessous de bras en gros plan.",
        materialPhoto: "Gros plan coton Oxford avec lumière naturelle.",
        fitPhoto: "Face et dos pour montrer longueur et ampleur."
      },
      actionPlan: [
        "Remplace le titre par la version optimisée.",
        "Ajoute les mesures épaules, aisselle à aisselle, longueur et manches.",
        "Refais une photo portée ou sur cintre avec fond clair.",
        "Teste 36 EUR pendant 72 heures, puis baisse à 31 EUR si aucun favori sérieux.",
        "Relance l'analyse après ajout de 3 concurrents avec prix et état."
      ],
      finalVerdict: {
        keepPrice: {
          recommended: true,
          reason: "Le prix actuel est prudent ; tu peux même tester plus haut si l'annonce est renforcée."
        },
        lowerPrice: {
          recommended: false,
          reason: "Pas prioritaire : le prix n'est pas le frein principal."
        },
        improveTitle: {
          recommended: true,
          reason: "Le titre doit capter marque, matière, coupe et taille immédiatement."
        },
        retakePhotos: {
          recommended: true,
          reason: "Une photo portée et l'étiquette peuvent justifier le prix marge."
        },
        addMeasurements: {
          recommended: true,
          reason: "Les mesures réduisent les hésitations sur la coupe oversize."
        },
        summary:
          "Verdict : garde le prix actuel ou teste plus haut après amélioration du titre, des photos et des mesures."
      }
    }
  },
  {
    id: "demo-leather-bag",
    createdAt: "2026-06-16T12:20:00.000Z",
    itemName: "Sac cuir marron vintage",
    itemType: "Sac",
    brand: "Vintage",
    itemCondition: "Bon état",
    category: "Accessoires",
    currentPrice: 39,
    saleGoal: "margin",
    report: {
      globalScore: 7.5,
      price: {
        currentPrice: 39,
        competitiveRange: {
          min: 32,
          max: 42,
          rationale:
            "Fourchette estimée avec sacs cuir vintage proches, selon état, patine et preuve matière."
        },
        fastSalePrice: 34,
        marginPrice: 40,
        analysis:
          "Le prix est défendable, mais seulement si la patine est bien montrée. Pour vendre vite, 34 EUR est plus agressif. Pour maximiser la marge, 40 EUR reste possible avec photos matière et intérieur."
      },
      optimizedTitle: "Sac vintage cuir marron - bandoulière réglable - format ville",
      optimizedDescription:
        "À vendre : sac vintage en cuir marron.\nFormat ville pratique, bandoulière réglable, fermeture fonctionnelle.\nPatine naturelle visible, intérieur propre selon photos.\nIdéal quotidien, style rétro/minimal.\nEnvoi rapide et emballage soigné.",
      weaknesses: [
        "La patine peut être prise pour de l'usure si elle n'est pas expliquée.",
        "Le format n'est pas évident sans photo portée ou objet d'échelle.",
        "L'intérieur doit être montré pour rassurer."
      ],
      competitorAnalysis: {
        summary:
          "Les concurrents à prix haut montrent mieux le cuir, la doublure et le volume réel du sac.",
        priceSignals: [
          "Zone basse : 32-35 EUR pour vente rapide.",
          "Zone marge : 39-42 EUR si cuir et intérieur sont prouvés.",
          "Le prix dépend fortement de la perception de la patine."
        ],
        positioningGaps: [
          "Ajoute une photo avec téléphone ou carnet pour l'échelle.",
          "Montre la doublure et la fermeture.",
          "Décris la patine comme un atout vintage."
        ],
        userProvidedSignals: [
          "Concurrent 35 EUR, intérieur non montré.",
          "Concurrent 42 EUR, photos cuir plus nettes."
        ]
      },
      photoAdvice: {
        wornPhoto: "Photo porté épaule ou main pour montrer le volume.",
        labelPhoto: "Étiquette ou marquage si disponible.",
        flawsPhoto: "Coins, fond, fermeture et zones de patine en gros plan.",
        materialPhoto: "Gros plan cuir avec lumière naturelle.",
        fitPhoto: "Face, dos et profil pour montrer l'épaisseur."
      },
      actionPlan: [
        "Remplace le titre par la version optimisée.",
        "Ajoute dimensions largeur, hauteur, profondeur et longueur bandoulière.",
        "Photographie intérieur, coins, fermeture et gros plan cuir.",
        "Teste 40 EUR si les photos sont refaites, sinon baisse à 34 EUR pour vendre vite.",
        "Compare les favoris après 7 jours et ajuste de 3 EUR."
      ],
      finalVerdict: {
        keepPrice: {
          recommended: true,
          reason: "Le prix peut tenir si la qualité du cuir est mieux prouvée."
        },
        lowerPrice: {
          recommended: false,
          reason: "Baisse seulement si les photos restent faibles ou sans favoris après 7 jours."
        },
        improveTitle: {
          recommended: true,
          reason: "Le titre doit commencer par sac vintage cuir marron."
        },
        retakePhotos: {
          recommended: true,
          reason: "Les photos matière et intérieur sont décisives pour ce type d'article."
        },
        addMeasurements: {
          recommended: true,
          reason: "Les dimensions évitent les retours mentaux sur le format réel."
        },
        summary:
          "Verdict : garde le prix, mais refais les photos et ajoute les dimensions avant de pousser l'annonce."
      }
    }
  }
];

export const dashboardStats = [
  { label: "Score moyen", value: "7.8/10", detail: "+0.6 sur les 7 derniers jours" },
  { label: "Prix optimisés", value: "12", detail: "4 hausses, 8 ajustements" },
  { label: "Temps économisé", value: "3 h 20", detail: "Estimé sur les rapports générés" }
];
