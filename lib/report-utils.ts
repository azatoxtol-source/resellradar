import type {
  AnalysisReport,
  CompetitorAnalysis,
  FinalVerdict,
  PhotoAdvice,
  StoredAnalysis
} from "@/lib/types";

type LegacyReport = Partial<AnalysisReport> & {
  competitivenessScore?: number;
  priceAnalysis?: string;
  fasterSaleTips?: string[];
};

type ReportContext = {
  currentPrice: number;
  itemName: string;
  category: string;
};

export function getReportScore(report: unknown) {
  if (isRecord(report) && Number.isFinite(report.globalScore)) {
    return Number(report.globalScore);
  }

  if (isRecord(report) && Number.isFinite(report.competitivenessScore)) {
    return Number(report.competitivenessScore);
  }

  return 7;
}

export function getRecommendedPrice(analysis: StoredAnalysis) {
  const report = coerceAnalysisReport(analysis.report, {
    currentPrice: analysis.currentPrice,
    itemName: analysis.itemName,
    category: analysis.category
  });
  const recommended =
    analysis.saleGoal === "margin" ? report.price.marginPrice : report.price.fastSalePrice;

  return Number.isFinite(recommended) ? recommended : report.price.fastSalePrice;
}

export function coerceAnalysisReport(report: unknown, context: ReportContext): AnalysisReport {
  const legacy = isRecord(report) ? (report as LegacyReport) : {};
  const currentPrice = toNumber(
    isRecord(legacy.price) ? legacy.price.currentPrice : undefined,
    context.currentPrice
  );
  const range =
    isRecord(legacy.price) && isRecord(legacy.price.competitiveRange)
      ? legacy.price.competitiveRange
      : undefined;
  const defaultMin = roundPrice(currentPrice * 0.86);
  const defaultMax = roundPrice(currentPrice * 1.14);

  return {
    globalScore: clampScore(toNumber(legacy.globalScore, getReportScore(legacy))),
    price: {
      currentPrice,
      competitiveRange: {
        min: roundPrice(toNumber(range?.min, defaultMin)),
        max: roundPrice(toNumber(range?.max, defaultMax)),
        rationale: toText(
          range?.rationale,
          "Fourchette estimée à partir des informations disponibles et du positionnement actuel."
        )
      },
      fastSalePrice: roundPrice(
        toNumber(isRecord(legacy.price) ? legacy.price.fastSalePrice : undefined, defaultMin)
      ),
      marginPrice: roundPrice(
        toNumber(isRecord(legacy.price) ? legacy.price.marginPrice : undefined, defaultMax)
      ),
      analysis: toText(
        isRecord(legacy.price) ? legacy.price.analysis : legacy.priceAnalysis,
        "Ton prix doit être jugé avec les concurrents fournis, la qualité des photos et la précision de l'annonce."
      )
    },
    optimizedTitle: toText(
      legacy.optimizedTitle,
      `${context.itemName} - ${context.category} - vintage, bon état`.slice(0, 90)
    ),
    optimizedDescription: toText(
      legacy.optimizedDescription,
      `${context.itemName} en bon état général. Ajoute les mesures, la matière et les défauts éventuels pour rassurer l'acheteur.`
    ),
    weaknesses: toStringArray(legacy.weaknesses, [
      "L'annonce manque d'éléments de preuve : mesures, matière, état détaillé et photos ciblées.",
      "Le positionnement prix reste fragile sans comparaison concurrente chiffrée."
    ]),
    competitorAnalysis: coerceCompetitorAnalysis(legacy.competitorAnalysis),
    photoAdvice: coercePhotoAdvice(legacy.photoAdvice),
    actionPlan: ensureFiveActionSteps(legacy.actionPlan ?? legacy.fasterSaleTips),
    finalVerdict: coerceFinalVerdict(legacy.finalVerdict, currentPrice, defaultMax)
  };
}

function coerceCompetitorAnalysis(value: unknown): CompetitorAnalysis {
  const record = isRecord(value) ? value : {};

  return {
    summary: toText(
      record.summary,
      "Les concurrents fournis donnent un repère utile, mais il faut mieux isoler prix, état, marque, photos et niveau de détail."
    ),
    priceSignals: toStringArray(record.priceSignals, [
      "Compare uniquement les annonces proches en marque, état, taille et style."
    ]),
    positioningGaps: toStringArray(record.positioningGaps, [
      "Ton annonce doit mieux prouver la valeur avec détails et photos."
    ]),
    userProvidedSignals: toStringArray(record.userProvidedSignals, [
      "Peu de signaux concurrents exploitables ont été fournis."
    ])
  };
}

function coercePhotoAdvice(value: unknown): PhotoAdvice {
  const record = isRecord(value) ? value : {};

  return {
    wornPhoto: toText(record.wornPhoto, "Ajoute une photo portée ou sur cintre pour montrer le tombé."),
    labelPhoto: toText(record.labelPhoto, "Montre l'étiquette de marque, taille et composition."),
    flawsPhoto: toText(record.flawsPhoto, "Photographie les défauts en gros plan pour éviter les litiges."),
    materialPhoto: toText(record.materialPhoto, "Ajoute un gros plan matière pour prouver la qualité."),
    fitPhoto: toText(record.fitPhoto, "Montre la coupe de face et de dos, vêtement bien à plat ou porté.")
  };
}

function coerceFinalVerdict(value: unknown, currentPrice: number, rangeMax: number): FinalVerdict {
  const record = isRecord(value) ? value : {};
  const lowerPrice = currentPrice > rangeMax;

  return {
    keepPrice: coerceDecision(record.keepPrice, !lowerPrice, "Garde le prix seulement si les photos et les mesures justifient la valeur."),
    lowerPrice: coerceDecision(record.lowerPrice, lowerPrice, "Baisse le prix si tu veux générer plus vite favoris et messages."),
    improveTitle: coerceDecision(record.improveTitle, true, "Le titre doit capter les mots-clés marketplace dès les premiers mots."),
    retakePhotos: coerceDecision(record.retakePhotos, true, "Les photos restent le levier le plus rapide pour augmenter la confiance."),
    addMeasurements: coerceDecision(record.addMeasurements, true, "Les mesures réduisent les hésitations et les questions répétées."),
    summary: toText(
      record.summary,
      "Priorité : rendre l'annonce plus précise avant de toucher fortement au prix."
    )
  };
}

function coerceDecision(value: unknown, recommended: boolean, fallbackReason: string) {
  const record = isRecord(value) ? value : {};

  return {
    recommended: typeof record.recommended === "boolean" ? record.recommended : recommended,
    reason: toText(record.reason, fallbackReason)
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function toText(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function toNumber(value: unknown, fallback: number) {
  const number = typeof value === "string" ? Number.parseFloat(value) : Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function toStringArray(value: unknown, fallback: string[]) {
  if (!Array.isArray(value)) {
    return fallback;
  }

  const strings = value.filter(
    (item): item is string => typeof item === "string" && Boolean(item.trim())
  );
  return strings.length ? strings.slice(0, 8) : fallback;
}

function ensureFiveActionSteps(value: unknown) {
  const fallback = [
    "Réécris le titre avec marque, type d'article, matière, coupe et taille.",
    "Ajoute les mesures à plat dans la description.",
    "Publie une photo portée ou sur cintre avec lumière naturelle.",
    "Montre l'étiquette, la matière et les défauts sans les cacher.",
    "Teste le prix conseillé vente rapide pendant 7 jours, puis ajuste selon les favoris."
  ];
  const steps = toStringArray(value, []);

  return [...steps, ...fallback].slice(0, 5);
}

function clampScore(score: number) {
  if (!Number.isFinite(score)) {
    return 7;
  }

  return Math.max(0, Math.min(10, Number(score.toFixed(1))));
}

function roundPrice(price: number) {
  if (!Number.isFinite(price)) {
    return 0;
  }

  return Math.max(0, Math.round(price));
}
