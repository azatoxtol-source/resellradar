import type {
  ObjectionResponse,
  OfferAnalysisReport,
  OpportunityFinalVerdict,
  OpportunityGoal,
  QuoteDiagnostic,
  ReportVersion,
  StoredAnalysis
} from "@/lib/types";

type ReportContext = {
  proposedPrice: number;
  prospectName: string;
};

type LegacyStoredAnalysis = {
  id?: unknown;
  createdAt?: unknown;
  itemName?: unknown;
  itemType?: unknown;
  brand?: unknown;
  category?: unknown;
  currentPrice?: unknown;
  saleGoal?: unknown;
  reportVersion?: unknown;
  inputPayload?: unknown;
  report?: unknown;
};

export function getReportScore(report: unknown) {
  if (isRecord(report) && Number.isFinite(Number(report.opportunityScore))) {
    return clampScore(Number(report.opportunityScore));
  }

  if (isRecord(report) && Number.isFinite(Number(report.globalScore))) {
    return clampScore(Number(report.globalScore));
  }

  if (isRecord(report) && Number.isFinite(Number(report.competitivenessScore))) {
    return clampScore(Number(report.competitivenessScore));
  }

  return 7;
}

export function getRecommendedPrice(analysis: StoredAnalysis) {
  const report = coerceOfferAnalysisReport(analysis.report, {
    proposedPrice: analysis.proposedPrice,
    prospectName: analysis.prospectName
  });

  return report.priceAnalysis.recommendedPrice;
}

export function normalizeStoredAnalysis(value: unknown): StoredAnalysis | null {
  if (!isRecord(value)) {
    return null;
  }

  const legacy = value as LegacyStoredAnalysis;
  const rawReport = legacy.report;
  const prospectName = toText(
    value.prospectName ?? legacy.itemName,
    "Opportunité sans nom"
  );
  const proposedPrice = toMoney(
    value.proposedPrice ?? legacy.currentPrice,
    inferLegacyCurrentPrice(rawReport)
  );
  const reportVersion = inferReportVersion(legacy.reportVersion, rawReport);

  return {
    id: toText(legacy.id, crypto.randomUUID()),
    createdAt: toText(legacy.createdAt, new Date().toISOString()),
    prospectName,
    userProfession: optionalText(value.userProfession ?? legacy.brand),
    serviceType: optionalText(value.serviceType ?? legacy.itemType ?? legacy.category),
    proposedPrice,
    goal: coerceGoal(value.goal ?? legacy.saleGoal),
    reportVersion,
    inputPayload: isRecord(legacy.inputPayload)
      ? (legacy.inputPayload as StoredAnalysis["inputPayload"])
      : undefined,
    report: coerceOfferAnalysisReport(rawReport, { proposedPrice, prospectName })
  };
}

export function coerceOfferAnalysisReport(
  report: unknown,
  context: ReportContext
): OfferAnalysisReport {
  if (isOfferReport(report)) {
    return coerceCurrentReport(report, context);
  }

  return adaptLegacyReport(report, context);
}

function coerceCurrentReport(
  report: Record<string, unknown>,
  context: ReportContext
): OfferAnalysisReport {
  const price = isRecord(report.priceAnalysis) ? report.priceAnalysis : {};
  const diagnostic = isRecord(report.quoteDiagnostic) ? report.quoteDiagnostic : {};
  const confidence = isRecord(report.confidence) ? report.confidence : {};
  const verdict = isRecord(report.finalVerdict) ? report.finalVerdict : {};
  const proposedPrice = toMoney(price.proposedPrice, context.proposedPrice);
  const minimumPrice = toMoney(price.minimumPrice, proposedPrice * 0.82);
  const recommendedPrice = toMoney(price.recommendedPrice, proposedPrice);
  const ambitiousPrice = toMoney(
    price.ambitiousPrice,
    Math.max(recommendedPrice, proposedPrice) * 1.18
  );

  return {
    reportVersion: "offer_v1",
    opportunityScore: clampScore(toNumber(report.opportunityScore, 7)),
    confidence: {
      level: coerceConfidenceLevel(confidence.level),
      reason: toText(
        confidence.reason,
        "Niveau de confiance fondé uniquement sur les informations fournies."
      )
    },
    priceAnalysis: {
      proposedPrice,
      minimumPrice,
      recommendedPrice,
      ambitiousPrice,
      implicitHourlyRate: toNullableMoney(price.implicitHourlyRate),
      estimatedCosts: toMoney(price.estimatedCosts, 0),
      negotiationRoom: toText(
        price.negotiationRoom,
        "Préserve le périmètre ou les délais avant d’accorder une remise."
      ),
      analysis: toText(
        price.analysis,
        "Le prix doit être validé avec le périmètre, le temps estimé et les coûts fournis."
      ),
      assumptions: toStringArray(price.assumptions, [
        "Aucune donnée de marché externe n’a été utilisée."
      ])
    },
    quoteDiagnostic: coerceQuoteDiagnostic(diagnostic),
    improvedProposal: toText(
      report.improvedProposal,
      buildProposalFallback(context.prospectName, recommendedPrice)
    ),
    clientReply: toText(
      report.clientReply,
      "Bonjour,\n\nMerci pour ton retour. Je te propose de valider ensemble le périmètre et les livrables afin de confirmer le budget et le calendrier.\n\nBien à toi,"
    ),
    objectionResponses: coerceObjections(report.objectionResponses),
    actionPlan: ensureFiveActionSteps(report.actionPlan),
    finalVerdict: coerceVerdict(verdict)
  };
}

function adaptLegacyReport(report: unknown, context: ReportContext): OfferAnalysisReport {
  const legacy = isRecord(report) ? report : {};
  const price = isRecord(legacy.price) ? legacy.price : {};
  const range = isRecord(price.competitiveRange) ? price.competitiveRange : {};
  const proposedPrice = toMoney(price.currentPrice, context.proposedPrice);
  const minimumPrice = toMoney(price.fastSalePrice ?? range.min, proposedPrice * 0.82);
  const ambitiousPrice = toMoney(price.marginPrice ?? range.max, proposedPrice * 1.14);
  const legacyVerdict = isRecord(legacy.finalVerdict) ? legacy.finalVerdict : {};
  const diagnostic = isRecord(legacy.competitorAnalysis) ? legacy.competitorAnalysis : {};
  const improvedTitle = optionalText(legacy.optimizedTitle);
  const improvedDescription = optionalText(legacy.optimizedDescription);

  return {
    reportVersion: "offer_v1",
    opportunityScore: getReportScore(legacy),
    confidence: {
      level: "low",
      reason:
        "Ce rapport a été créé avec l’ancien format. Son contenu est conservé, mais les nouvelles sections n’étaient pas encore disponibles."
    },
    priceAnalysis: {
      proposedPrice,
      minimumPrice,
      recommendedPrice:
        proposedPrice <= ambitiousPrice ? proposedPrice : Math.max(minimumPrice, ambitiousPrice),
      ambitiousPrice,
      implicitHourlyRate: null,
      estimatedCosts: 0,
      negotiationRoom:
        "Le rapport historique ne contenait pas de stratégie de négociation détaillée.",
      analysis: toText(
        price.analysis ?? legacy.priceAnalysis,
        "Analyse de prix conservée depuis l’ancien rapport."
      ),
      assumptions: [
        toText(
          range.rationale,
          "Les hypothèses détaillées de l’ancien rapport ne sont pas disponibles."
        )
      ]
    },
    quoteDiagnostic: {
      strengths: improvedTitle ? [`Contenu historique : ${improvedTitle}`] : [],
      weaknesses: toStringArray(legacy.weaknesses, [
        "Le diagnostic détaillé n’existait pas dans cet ancien rapport."
      ]),
      scopeRisks: toStringArray(diagnostic.positioningGaps, []),
      missingInformation: [
        "Temps estimé, coûts, budget client et périmètre devront être ajoutés dans une nouvelle opportunité."
      ]
    },
    improvedProposal:
      [improvedTitle, improvedDescription].filter(Boolean).join("\n\n") ||
      buildProposalFallback(context.prospectName, proposedPrice),
    clientReply:
      "Ce rapport historique ne contenait pas de réponse client. Crée une nouvelle opportunité pour en générer une.",
    objectionResponses: [],
    actionPlan: ensureFiveActionSteps(
      legacy.actionPlan ?? legacy.fasterSaleTips,
      true
    ),
    finalVerdict: {
      status: "clarify",
      headline: "Rapport historique conservé",
      summary: toText(
        legacyVerdict.summary,
        "Le contenu d’origine reste consultable. Une nouvelle analyse produira le rapport commercial complet."
      ),
      nextMove:
        "Crée une nouvelle opportunité avec le besoin client, le périmètre, le temps et le budget."
    }
  };
}

function coerceQuoteDiagnostic(value: Record<string, unknown>): QuoteDiagnostic {
  return {
    strengths: toStringArray(value.strengths, [
      "Le besoin et l’offre peuvent être transformés en proposition structurée."
    ]),
    weaknesses: toStringArray(value.weaknesses, [
      "Le périmètre ou la valeur apportée manque encore de précision."
    ]),
    scopeRisks: toStringArray(value.scopeRisks, [
      "Précise les limites de la mission pour éviter les demandes hors périmètre."
    ]),
    missingInformation: toStringArray(value.missingInformation, [
      "Valide le calendrier, les critères de réussite et la prochaine étape."
    ])
  };
}

function coerceObjections(value: unknown): ObjectionResponse[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(isRecord)
    .map((item) => ({
      objection: toText(item.objection, "Objection du prospect"),
      response: toText(item.response, "Clarifie la valeur et le périmètre avant de négocier.")
    }))
    .slice(0, 5);
}

function coerceVerdict(value: Record<string, unknown>): OpportunityFinalVerdict {
  return {
    status: coerceVerdictStatus(value.status),
    headline: toText(value.headline, "Clarifie le périmètre avant envoi"),
    summary: toText(
      value.summary,
      "La proposition peut avancer une fois le prix, les livrables et la prochaine étape alignés."
    ),
    nextMove: toText(
      value.nextMove,
      "Envoie une version courte, claire et orientée résultat."
    )
  };
}

function ensureFiveActionSteps(value: unknown, legacy = false) {
  const fallback = legacy
    ? [
        "Recrée cette opportunité avec le nouveau formulaire.",
        "Ajoute les livrables et les limites de périmètre.",
        "Renseigne le temps estimé et les coûts éventuels.",
        "Ajoute le budget ou le dernier message du prospect.",
        "Génère une nouvelle proposition et une réponse client."
      ]
    : [
        "Clarifie le résultat attendu et les critères de réussite.",
        "Cadre les livrables, les limites et le nombre d’allers-retours.",
        "Valide le prix recommandé au regard du temps et des coûts.",
        "Envoie la proposition améliorée avec une prochaine étape précise.",
        "Programme une relance courte si le prospect ne répond pas."
      ];
  const steps = toStringArray(value, []);

  return [...steps, ...fallback].slice(0, 5);
}

function buildProposalFallback(prospectName: string, price: number) {
  return [
    `Proposition pour ${prospectName}`,
    "",
    "Objectif",
    "Clarifier le résultat attendu et la valeur de la mission.",
    "",
    "Périmètre",
    "Les livrables, délais et limites seront confirmés avant démarrage.",
    "",
    `Investissement : ${roundMoney(price)} EUR`,
    "",
    "Prochaine étape",
    "Valider le périmètre et le calendrier de lancement."
  ].join("\n");
}

function inferReportVersion(value: unknown, report: unknown): ReportVersion {
  if (value === "offer_v1" || isOfferReport(report)) {
    return "offer_v1";
  }

  return "resell_v1";
}

function inferLegacyCurrentPrice(report: unknown) {
  if (!isRecord(report) || !isRecord(report.price)) {
    return 0;
  }

  return toMoney(report.price.currentPrice, 0);
}

function isOfferReport(value: unknown): value is Record<string, unknown> {
  return (
    isRecord(value) &&
    (value.reportVersion === "offer_v1" ||
      "opportunityScore" in value ||
      "priceAnalysis" in value)
  );
}

function coerceGoal(value: unknown): OpportunityGoal | undefined {
  if (
    value === "sign_fast" ||
    value === "protect_margin" ||
    value === "negotiate" ||
    value === "follow_up"
  ) {
    return value;
  }

  if (value === "fast") return "sign_fast";
  if (value === "margin") return "protect_margin";
  return undefined;
}

function coerceConfidenceLevel(value: unknown): "low" | "medium" | "high" {
  return value === "high" || value === "medium" ? value : "low";
}

function coerceVerdictStatus(
  value: unknown
): OpportunityFinalVerdict["status"] {
  if (
    value === "send" ||
    value === "raise_price" ||
    value === "reduce_scope" ||
    value === "clarify" ||
    value === "negotiate" ||
    value === "follow_up"
  ) {
    return value;
  }

  return "clarify";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function toText(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function optionalText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function toNumber(value: unknown, fallback: number) {
  const number = typeof value === "string" ? Number.parseFloat(value) : Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function toMoney(value: unknown, fallback: number) {
  return roundMoney(toNumber(value, fallback));
}

function toNullableMoney(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? roundMoney(number) : null;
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

function clampScore(score: number) {
  if (!Number.isFinite(score)) {
    return 7;
  }

  return Math.max(0, Math.min(10, Number(score.toFixed(1))));
}

function roundMoney(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, Math.round(value));
}
