import OpenAI from "openai";
import type { AnalysisInput, AnalysisReport, CompetitorInput } from "@/lib/types";
import { coerceAnalysisReport } from "@/lib/report-utils";

const reportJsonContract = `{
  "globalScore": number,
  "price": {
    "currentPrice": number,
    "competitiveRange": {
      "min": number,
      "max": number,
      "rationale": string
    },
    "fastSalePrice": number,
    "marginPrice": number,
    "analysis": string
  },
  "optimizedTitle": string,
  "optimizedDescription": string,
  "weaknesses": string[],
  "competitorAnalysis": {
    "summary": string,
    "priceSignals": string[],
    "positioningGaps": string[],
    "userProvidedSignals": string[]
  },
  "photoAdvice": {
    "wornPhoto": string,
    "labelPhoto": string,
    "flawsPhoto": string,
    "materialPhoto": string,
    "fitPhoto": string
  },
  "actionPlan": string[],
  "finalVerdict": {
    "keepPrice": { "recommended": boolean, "reason": string },
    "lowerPrice": { "recommended": boolean, "reason": string },
    "improveTitle": { "recommended": boolean, "reason": string },
    "retakePhotos": { "recommended": boolean, "reason": string },
    "addMeasurements": { "recommended": boolean, "reason": string },
    "summary": string
  }
}`;

export class AnalysisGenerationError extends Error {
  constructor(
    public readonly code: "OPENAI_CONFIG_ERROR" | "OPENAI_UNAVAILABLE",
    message: string,
    public readonly diagnostics: OpenAIErrorDiagnostics
  ) {
    super(message);
    this.name = "AnalysisGenerationError";
  }
}

export type OpenAIErrorDiagnostics = {
  httpStatus: number | null;
  errorCode: string | null;
  errorMessage: string;
  model: string;
  apiKeyPresent: boolean;
};

type GenerateAnalysisOptions = {
  allowHeuristicFallback?: boolean;
};

export async function generateAnalysisReport(
  input: AnalysisInput,
  options: GenerateAnalysisOptions = {}
): Promise<AnalysisReport> {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  if (!apiKey) {
    if (options.allowHeuristicFallback) {
      return generateHeuristicReport(input);
    }

    throw new AnalysisGenerationError(
      "OPENAI_CONFIG_ERROR",
      "OPENAI_API_KEY est absente. Ajoute-la aux variables serveur.",
      {
        httpStatus: null,
        errorCode: "missing_api_key",
        errorMessage: "OPENAI_API_KEY is missing from the server environment.",
        model,
        apiKeyPresent: false
      }
    );
  }

  const client = new OpenAI({
    apiKey,
    maxRetries: 1,
    timeout: 30_000
  });

  let completion;

  try {
    completion = await client.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: [
            "Tu es un consultant revente textile pour Vinted, friperies et petits e-commerçants.",
            "Ton ton est direct, concret, orienté vente. Tu donnes des recommandations prêtes à appliquer.",
            "Tu ne proposes jamais de scraping automatique et tu n'inventes pas de données externes.",
            "Si l'utilisateur fournit peu d'informations, tu fais des hypothèses prudentes et tu expliques quoi vérifier.",
            "Tu optimises surtout prix, titre, description, photos, mesures et positionnement concurrentiel."
          ].join(" ")
        },
        {
          role: "user",
          content: [
            "Génère un rapport IA très utile au format JSON strict.",
            "Le rapport doit aider à vendre plus vite ou avec plus de marge sur une marketplace type Vinted.",
            "Le plan d'action doit contenir exactement 5 étapes.",
            "La description optimisée doit être prête à copier-coller.",
            `Contrat JSON: ${reportJsonContract}`,
            `Article: ${input.itemName}`,
            `Type d'article: ${input.itemType || "non fourni"}`,
            `Marque: ${input.brand || "non fournie"}`,
            `Taille: ${input.sizeLabel || "non fournie"}`,
            `État: ${input.itemCondition || "non fourni"}`,
            `Catégorie: ${input.category}`,
            `Prix actuel: ${input.currentPrice} EUR`,
            `Prix d'achat: ${formatOptionalMoney(input.purchasePrice)}`,
            `Objectif vendeur: ${input.saleGoal === "margin" ? "maximiser la marge" : "vendre vite"}`,
            `Favoris observés: ${formatOptionalNumber(input.observedFavorites)}`,
            `Vues observées: ${formatOptionalNumber(input.observedViews)}`,
            `Description actuelle: ${input.currentDescription || "non fournie"}`,
            `Concurrents fournis par l'utilisateur: ${JSON.stringify(input.competitors)}`,
            `Photos ou captures fournies: ${input.photoSummary.join(", ") || "aucune"}`
          ].join("\n")
        }
      ],
      temperature: 0.35
    });
  } catch (error) {
    throw new AnalysisGenerationError(
      "OPENAI_UNAVAILABLE",
      "OpenAI ne répond pas pour le moment. Réessaie dans quelques instants.",
      buildOpenAIErrorDiagnostics(error, model, apiKey)
    );
  }

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new AnalysisGenerationError(
      "OPENAI_UNAVAILABLE",
      "OpenAI a renvoyé une réponse vide. Réessaie dans quelques instants.",
      {
        httpStatus: 200,
        errorCode: "empty_response",
        errorMessage: "OpenAI returned an empty completion.",
        model: completion.model || model,
        apiKeyPresent: true
      }
    );
  }

  try {
    return coerceAnalysisReport(JSON.parse(raw), {
      currentPrice: input.currentPrice,
      itemName: input.itemName,
      category: input.category
    });
  } catch (error) {
    throw new AnalysisGenerationError(
      "OPENAI_UNAVAILABLE",
      "Le rapport OpenAI reçu est invalide. Relance l’analyse.",
      {
        httpStatus: 200,
        errorCode: "invalid_json_response",
        errorMessage: sanitizeOpenAIErrorMessage(
          error instanceof Error ? error.message : "OpenAI returned invalid JSON.",
          apiKey
        ),
        model: completion.model || model,
        apiKeyPresent: true
      }
    );
  }
}

function buildOpenAIErrorDiagnostics(
  error: unknown,
  model: string,
  apiKey: string
): OpenAIErrorDiagnostics {
  const errorRecord = asRecord(error);
  const nestedError = asRecord(errorRecord.error);
  const cause = asRecord(errorRecord.cause);
  const status = errorRecord.status;
  const code = errorRecord.code ?? nestedError.code ?? cause.code;
  const message =
    errorRecord.message ??
    nestedError.message ??
    cause.message ??
    "Unknown OpenAI error.";

  return {
    httpStatus: typeof status === "number" ? status : null,
    errorCode: sanitizeOpenAIErrorValue(code, apiKey),
    errorMessage: sanitizeOpenAIErrorMessage(message, apiKey),
    model,
    apiKeyPresent: true
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function sanitizeOpenAIErrorValue(value: unknown, apiKey: string) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return sanitizeOpenAIErrorMessage(value, apiKey);
}

function sanitizeOpenAIErrorMessage(value: unknown, apiKey: string) {
  return String(value)
    .replaceAll(apiKey, "[REDACTED_API_KEY]")
    .replace(/Bearer\s+[^\s,;]+/gi, "Bearer [REDACTED_API_KEY]")
    .replace(/sk-[A-Za-z0-9_-]{8,}/g, "[REDACTED_API_KEY]")
    .replace(/[\r\n\t]+/g, " ")
    .slice(0, 1_000);
}

function generateHeuristicReport(input: AnalysisInput): AnalysisReport {
  const competitorPrices = extractCompetitorPrices(input.competitors);
  const priceRange = estimateCompetitiveRange(input.currentPrice, competitorPrices);
  const fastSalePrice = roundPrice(priceRange.min + (priceRange.max - priceRange.min) * 0.22);
  const marginPrice = roundPrice(priceRange.min + (priceRange.max - priceRange.min) * 0.82);
  const priceStatus = getPriceStatus(input.currentPrice, priceRange.min, priceRange.max);
  const infoSignals = getInfoSignals(input);
  const globalScore = scoreAnalysis(input, priceStatus, infoSignals, competitorPrices.length);
  const improvedTitle = buildOptimizedTitle(input);
  const optimizedDescription = buildOptimizedDescription(input, infoSignals);

  return {
    globalScore,
    price: {
      currentPrice: roundPrice(input.currentPrice),
      competitiveRange: {
        min: priceRange.min,
        max: priceRange.max,
        rationale: priceRange.rationale
      },
      fastSalePrice,
      marginPrice,
      analysis: buildPriceAnalysis(input, priceRange.min, priceRange.max, fastSalePrice, marginPrice)
    },
    optimizedTitle: improvedTitle,
    optimizedDescription,
    weaknesses: buildWeaknesses(input, infoSignals, competitorPrices.length),
    competitorAnalysis: {
      summary: buildCompetitorSummary(input.competitors, competitorPrices, priceRange),
      priceSignals: buildPriceSignals(competitorPrices, input.currentPrice),
      positioningGaps: buildPositioningGaps(input, infoSignals),
      userProvidedSignals: buildUserProvidedSignals(input.competitors)
    },
    photoAdvice: {
      wornPhoto: "Ajoute une photo portée ou sur cintre, cadrée de face, pour montrer le tombé réel. C'est souvent ce qui déclenche le favori.",
      labelPhoto: "Montre l'étiquette marque, taille et composition. Si la marque est recherchée, c'est une preuve de valeur.",
      flawsPhoto: "Photographie chaque défaut en gros plan. Un défaut montré rassure plus qu'un défaut découvert après achat.",
      materialPhoto: "Ajoute un gros plan matière avec lumière naturelle. La texture justifie mieux le prix, surtout laine, cuir, denim ou cachemire.",
      fitPhoto: "Montre la coupe de face et de dos, vêtement bien posé ou porté. L'acheteur doit comprendre ample, droit, cintré, oversize ou court."
    },
    actionPlan: buildActionPlan(input, priceStatus, fastSalePrice, marginPrice),
    finalVerdict: {
      keepPrice: {
        recommended: priceStatus === "aligned" || priceStatus === "low",
        reason:
          priceStatus === "high"
            ? "Ne garde ce prix que si tu refais les photos et ajoutes mesures, matière et état détaillé."
            : "Le prix peut rester en place si tu renforces le titre et la preuve visuelle."
      },
      lowerPrice: {
        recommended: priceStatus === "high",
        reason:
          priceStatus === "high"
            ? `Baisse vers ${fastSalePrice} EUR pour vendre plus vite et revenir dans la zone concurrentielle.`
            : "Pas prioritaire. Travaille d'abord le titre, les photos et la description."
      },
      improveTitle: {
        recommended: true,
        reason: "Le titre doit commencer par les mots-clés recherchés : marque, type, matière, coupe, taille, style."
      },
      retakePhotos: {
        recommended: input.photoSummary.length < 3,
        reason:
          input.photoSummary.length < 3
            ? "Refais au moins une photo portée, une étiquette, une matière et un défaut éventuel."
            : "Les photos existent, mais vérifie qu'elles couvrent porté, étiquette, matière, coupe et défauts."
      },
      addMeasurements: {
        recommended: !infoSignals.hasMeasurements,
        reason: infoSignals.hasMeasurements
          ? "Les mesures sont déjà un bon signal, garde-les visibles dans la description."
          : "Ajoute largeur épaules, aisselle à aisselle, longueur et manches pour réduire les questions."
      },
      summary: buildVerdictSummary(priceStatus, fastSalePrice)
    }
  };
}

function extractCompetitorPrices(competitors: CompetitorInput[]) {
  const prices = competitors.flatMap((competitor) => {
    const explicitPrice = parsePrice(competitor.price);
    const currencyPrices = Array.from(
      competitor.notes.matchAll(
        /(?:€|eur)\s*(\d+(?:[,.]\d{1,2})?)|(\d+(?:[,.]\d{1,2})?)\s*(?:€|eur)/gi
      )
    )
      .map((match) => parsePrice(match[1] ?? match[2]))
      .filter((price) => Number.isFinite(price) && price >= 3 && price <= 2000);

    return [explicitPrice, ...currencyPrices].filter(
      (price) => Number.isFinite(price) && price >= 3 && price <= 2000
    );
  });

  return Array.from(new Set(prices.map((price) => roundPrice(price))));
}

function parsePrice(value?: string) {
  if (!value) {
    return Number.NaN;
  }

  return Number.parseFloat(value.replace(",", "."));
}

function formatOptionalNumber(value?: number) {
  return Number.isFinite(value) ? String(value) : "non fourni";
}

function formatOptionalMoney(value?: number) {
  return Number.isFinite(value) ? `${value} EUR` : "non fourni";
}

function estimateCompetitiveRange(currentPrice: number, competitorPrices: number[]) {
  if (competitorPrices.length === 0) {
    return {
      min: roundPrice(currentPrice * 0.82),
      max: roundPrice(currentPrice * 1.14),
      rationale:
        "Aucun prix concurrent exploitable n'a été fourni. La fourchette part du prix actuel avec une marge prudente pour tester la demande."
    };
  }

  const sorted = [...competitorPrices].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];

  if (sorted.length === 1) {
    return {
      min: roundPrice(min * 0.9),
      max: roundPrice(min * 1.12),
      rationale:
        "Un seul prix concurrent chiffré est exploitable. La fourchette reste volontairement serrée autour de ce repère."
    };
  }

  return {
    min: roundPrice(min),
    max: roundPrice(max),
    rationale: `Fourchette basée sur ${sorted.length} prix concurrents fournis par l'utilisateur.`
  };
}

function getPriceStatus(currentPrice: number, min: number, max: number) {
  if (currentPrice > max) {
    return "high" as const;
  }

  if (currentPrice < min) {
    return "low" as const;
  }

  return "aligned" as const;
}

function getInfoSignals(input: AnalysisInput) {
  const text = [
    input.itemName,
    input.itemType,
    input.brand,
    input.sizeLabel,
    input.itemCondition,
    input.category,
    input.currentDescription
  ]
    .join(" ")
    .toLowerCase();
  const hasExplicitMissingMeasurements = /\b(pas de mesures|sans mesures|mesures manquantes|mesures absentes)\b/.test(text);
  const hasMeasurementSignal = /\b(cm|mesure|mesures|aisselle|epaules|épaules|longueur|manches|taille\s+\d)\b/.test(text);

  return {
    hasBrandSignal: /\b(nike|adidas|ralph|levi|levis|carhartt|lacoste|patagonia|burberry|zara|mango|uniqlo|cachemire|cuir|laine)\b/.test(text),
    hasMeasurements: hasMeasurementSignal && !hasExplicitMissingMeasurements,
    hasCondition: /\b(neuf|tres bon|très bon|bon état|etat|état|defaut|défaut|tache|usure)\b/.test(text),
    hasMaterial: /\b(coton|laine|cuir|denim|jean|cachemire|soie|lin|polyester|viscose|matiere|matière)\b/.test(text),
    hasFit: /\b(oversize|coupe|droit|droite|cintré|cintree|regular|slim|large|ample|court|long)\b/.test(text)
  };
}

function scoreAnalysis(
  input: AnalysisInput,
  priceStatus: "high" | "low" | "aligned",
  infoSignals: ReturnType<typeof getInfoSignals>,
  competitorCount: number
) {
  let score = 5.8;

  if (priceStatus === "aligned") score += 0.9;
  if (priceStatus === "low") score += 0.5;
  if (priceStatus === "high") score -= 0.7;
  if (competitorCount > 0) score += 0.5;
  if (input.itemType) score += 0.25;
  if (input.brand) score += 0.35;
  if (input.sizeLabel) score += 0.25;
  if (input.itemCondition) score += 0.25;
  if (Number.isFinite(input.purchasePrice)) score += 0.2;
  if (input.currentDescription.length > 120) score += 0.4;
  if (infoSignals.hasMeasurements) score += 0.5;
  if (!infoSignals.hasMeasurements) score -= 0.5;
  if (infoSignals.hasCondition) score += 0.2;
  if (infoSignals.hasMaterial) score += 0.3;
  if (infoSignals.hasFit) score += 0.2;
  if (input.photoSummary.length === 0) score -= 0.7;
  if (input.photoSummary.length > 0) score += 0.4;
  if (input.photoSummary.length >= 4) score += 0.3;

  return clampScore(score);
}

function buildPriceAnalysis(
  input: AnalysisInput,
  min: number,
  max: number,
  fastSalePrice: number,
  marginPrice: number
) {
  const currentPrice = input.currentPrice;
  const marginText = Number.isFinite(input.purchasePrice)
    ? ` Avec un prix d'achat de ${input.purchasePrice} EUR, surveille surtout la marge nette après frais et négociation.`
    : " Ajoute le prix d'achat pour calculer une marge plus fiable.";
  const goalText =
    input.saleGoal === "margin"
      ? "Comme ton objectif est la marge, ne baisse pas trop vite : commence par améliorer photos, titre et preuve d'état."
      : "Comme ton objectif est la vente rapide, privilégie le prix qui crée des favoris et des messages dans les 48 premières heures.";

  if (currentPrice > max) {
    return `Ton prix actuel (${roundPrice(currentPrice)} EUR) est au-dessus de la zone estimée ${min}-${max} EUR. Pour vendre vite, vise ${fastSalePrice} EUR. Pour garder plus de marge, teste ${marginPrice} EUR seulement avec meilleures photos, mesures et description plus précise. ${goalText}${marginText}`;
  }

  if (currentPrice < min) {
    return `Ton prix actuel (${roundPrice(currentPrice)} EUR) est sous la zone estimée ${min}-${max} EUR. Tu peux vendre vite, mais tu laisses probablement de la marge. Teste ${marginPrice} EUR si l'article reçoit vite des favoris. ${goalText}${marginText}`;
  }

  return `Ton prix actuel (${roundPrice(currentPrice)} EUR) est dans la zone estimée ${min}-${max} EUR. Pour vendre vite, place-toi à ${fastSalePrice} EUR. Pour maximiser la marge, teste ${marginPrice} EUR avec un titre plus fort et des photos plus rassurantes. ${goalText}${marginText}`;
}

function buildOptimizedTitle(input: AnalysisInput) {
  const text = `${input.itemName} ${input.itemType} ${input.brand} ${input.sizeLabel} ${input.category} ${input.currentDescription}`.toLowerCase();
  const size = extractSize(text);
  const fit = extractFit(text);
  const keywords = [
    [input.brand, input.itemType || input.itemName].filter(Boolean).join(" "),
    size || (input.sizeLabel ? `taille ${input.sizeLabel.toUpperCase()}` : ""),
    fit,
    text.includes("vintage") ? "" : "vintage",
    input.itemCondition || "bon état",
    input.category.replace("Vinted /", "").trim()
  ].filter(Boolean);

  return Array.from(new Set(keywords))
    .join(" - ")
    .replace(/\s+/g, " ")
    .slice(0, 110);
}

function extractSize(text: string) {
  const match = text.match(/\btaille\s+(xxs|xs|s|m|l|xl|xxl|\d{2,3})\b/i);
  if (!match?.[1]) {
    return "";
  }

  return `taille ${match[1].toUpperCase()}`;
}

function extractFit(text: string) {
  const fit = ["oversize", "droite", "droit", "slim", "ample", "cintrée", "cintree", "courte", "court"].find(
    (item) => text.includes(item)
  );

  if (!fit) {
    return "";
  }

  return `coupe ${fit === "droit" ? "droite" : fit}`;
}

function buildOptimizedDescription(input: AnalysisInput, infoSignals: ReturnType<typeof getInfoSignals>) {
  const condition = infoSignals.hasCondition
    ? "État conforme aux informations indiquées dans l'annonce."
    : "Bon état général à vérifier sur les photos, défauts éventuels signalés en détail.";
  const material = infoSignals.hasMaterial
    ? "Matière visible dans l'annonce et à confirmer avec photo d'étiquette."
    : "Matière à confirmer sur l'étiquette, photo recommandée pour rassurer l'acheteur.";
  const fit = infoSignals.hasFit
    ? "Coupe indiquée dans l'annonce."
    : "Coupe à préciser : droite, ample, oversize, cintrée ou courte selon le rendu réel.";
  const measurements = infoSignals.hasMeasurements
    ? "Mesures disponibles dans l'annonce."
    : "Mesures conseillées : aisselle à aisselle, longueur totale, épaules et manches.";
  const itemLine = [input.brand, input.itemType || input.itemName, input.sizeLabel]
    .filter(Boolean)
    .join(" ");

  return [
    `À vendre : ${itemLine || input.itemName}.`,
    input.itemCondition ? `État : ${input.itemCondition}.` : "",
    `${condition}`,
    `${material}`,
    `${fit}`,
    `${measurements}`,
    "Envoi rapide et soigné. N'hésite pas à poser une question avant achat si tu veux une mesure ou une photo supplémentaire."
  ].filter(Boolean).join("\n");
}

function buildWeaknesses(
  input: AnalysisInput,
  infoSignals: ReturnType<typeof getInfoSignals>,
  competitorCount: number
) {
  const weaknesses = [];

  if (!infoSignals.hasMeasurements) {
    weaknesses.push("Mesures absentes ou peu visibles : c'est un frein direct pour les vêtements.");
  }

  if (!input.brand) {
    weaknesses.push("Marque non renseignée : si elle existe, elle doit être visible dans le titre et l'étiquette.");
  }

  if (!input.sizeLabel) {
    weaknesses.push("Taille non renseignée : c'est une information de décision pour Vinted.");
  }

  if (!input.itemCondition) {
    weaknesses.push("État trop vague : précise neuf, très bon état, bon état, défauts ou usure.");
  }

  if (!infoSignals.hasMaterial) {
    weaknesses.push("Matière pas assez prouvée : ajoute composition et gros plan textile.");
  }

  if (!infoSignals.hasFit) {
    weaknesses.push("Coupe trop vague : précise oversize, droit, slim, court, long ou ample.");
  }

  if (input.photoSummary.length === 0) {
    weaknesses.push("Aucune photo/capture fournie au rapport : impossible de valider lumière, défauts et rendu porté.");
  }

  if (competitorCount === 0) {
    weaknesses.push("Pas assez de données concurrentes chiffrées : colle au moins 3 annonces proches avec prix et état.");
  }

  if (input.currentDescription.length < 100) {
    weaknesses.push("Description trop courte : elle ne répond pas encore aux objections de l'acheteur.");
  }

  if (input.observedViews && input.observedViews > 80 && (!input.observedFavorites || input.observedFavorites < 3)) {
    weaknesses.push("Beaucoup de vues mais peu de favoris : le prix, la première photo ou le titre ne déclenchent pas assez d'intérêt.");
  }

  return weaknesses.length
    ? weaknesses
    : ["L'annonce est correcte ; le gain se joue maintenant sur l'ordre des mots-clés et la qualité des photos."];
}

function buildCompetitorSummary(
  competitors: CompetitorInput[],
  prices: number[],
  priceRange: ReturnType<typeof estimateCompetitiveRange>
) {
  if (competitors.length === 0) {
    return "Aucun concurrent fourni. Le rapport reste exploitable, mais ajoute 3 à 5 annonces similaires pour fiabiliser le prix.";
  }

  if (prices.length === 0) {
    return "Des concurrents ont été fournis, mais peu de prix sont exploitables. Ajoute le prix, l'état et les favoris si possible.";
  }

  return `Les concurrents fournis placent le marché estimé entre ${priceRange.min} et ${priceRange.max} EUR. Ton annonce doit être meilleure sur titre, photos et preuves d'état pour justifier le haut de fourchette.`;
}

function buildPriceSignals(prices: number[], currentPrice: number) {
  if (prices.length === 0) {
    return [
      "Aucun prix concurrent clair. Colle des lignes du type : titre - prix - état - favoris.",
      `Ton prix actuel (${roundPrice(currentPrice)} EUR) sert donc de point de départ, pas de vérité marché.`
    ];
  }

  const average = prices.reduce((sum, price) => sum + price, 0) / prices.length;

  return [
    `Prix moyen des concurrents fournis : ${roundPrice(average)} EUR.`,
    `Prix le plus bas fourni : ${roundPrice(Math.min(...prices))} EUR.`,
    `Prix le plus haut fourni : ${roundPrice(Math.max(...prices))} EUR.`
  ];
}

function buildPositioningGaps(input: AnalysisInput, infoSignals: ReturnType<typeof getInfoSignals>) {
  return [
    infoSignals.hasBrandSignal
      ? "La marque ou matière forte est présente : mets-la au tout début du titre."
      : "Marque ou matière forte peu évidente : ajoute l'information si elle existe.",
    input.photoSummary.length >= 4
      ? "Tu as assez de photos/captures ; vérifie maintenant qu'elles répondent aux objections."
      : "La preuve visuelle est insuffisante : ajoute porté, étiquette, matière, défauts et coupe.",
    infoSignals.hasMeasurements
      ? "Les mesures aident déjà le passage à l'achat."
      : "Sans mesures, l'acheteur hésite ou envoie une question au lieu d'acheter.",
    input.observedFavorites
      ? `${input.observedFavorites} favoris observés : utilise ce signal pour tester une marge plus haute ou une baisse limitée.`
      : "Ajoute le nombre de favoris si disponible pour mieux juger l'attractivité."
  ];
}

function buildUserProvidedSignals(competitors: CompetitorInput[]) {
  if (competitors.length === 0) {
    return ["Aucun signal concurrent fourni."];
  }

  return competitors.map((competitor) => competitor.notes).slice(0, 5);
}

function buildActionPlan(
  input: AnalysisInput,
  priceStatus: "high" | "low" | "aligned",
  fastSalePrice: number,
  marginPrice: number
) {
  const priceStep =
    priceStatus === "high"
      ? `Baisse le prix à ${fastSalePrice} EUR pendant 7 jours pour créer de la traction.`
      : priceStatus === "low"
        ? `Teste ${marginPrice} EUR pendant 48 heures avant de descendre, car ton prix est déjà attractif.`
        : input.saleGoal === "margin"
          ? `Teste ${marginPrice} EUR si tu améliores d'abord photos, titre et preuves d'état.`
          : `Garde le prix ou passe à ${fastSalePrice} EUR si tu veux accélérer la vente.`;

  return [
    "Réécris le titre avec marque, type d'article, taille, matière, coupe et style dans cet ordre.",
    "Remplace la description par la version optimisée, puis ajoute les mesures à plat.",
    "Ajoute ou refais les photos clés : porté, étiquette, défauts, matière, coupe.",
    priceStep,
    input.competitors.length
      ? "Recompare dans 7 jours avec les concurrents fournis : favoris, messages, vues et prix."
      : "Ajoute 3 concurrents proches avec prix et état, puis relance l'analyse pour fiabiliser la fourchette."
  ];
}

function buildVerdictSummary(priceStatus: "high" | "low" | "aligned", fastSalePrice: number) {
  if (priceStatus === "high") {
    return `Verdict : baisse le prix vers ${fastSalePrice} EUR ou améliore fortement titre, photos et mesures avant de garder le prix actuel.`;
  }

  if (priceStatus === "low") {
    return "Verdict : le prix peut vendre vite. Optimise l'annonce avant de remonter légèrement pour récupérer de la marge.";
  }

  return "Verdict : le prix est défendable. Le plus gros levier est d'améliorer titre, photos et mesures.";
}

function roundPrice(price: number) {
  if (!Number.isFinite(price)) {
    return 0;
  }

  return Math.max(0, Math.round(price));
}

function clampScore(score: number) {
  if (!Number.isFinite(score)) {
    return 7;
  }

  return Math.max(0, Math.min(10, Number(score.toFixed(1))));
}
