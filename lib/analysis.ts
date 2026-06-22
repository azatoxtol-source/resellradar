import OpenAI from "openai";
import { coerceOfferAnalysisReport } from "@/lib/report-utils";
import type {
  OfferAnalysisReport,
  OpportunityGoal,
  OpportunityInput
} from "@/lib/types";

const reportJsonContract = `{
  "reportVersion": "offer_v1",
  "opportunityScore": number,
  "confidence": {
    "level": "low" | "medium" | "high",
    "reason": string
  },
  "priceAnalysis": {
    "proposedPrice": number,
    "minimumPrice": number,
    "recommendedPrice": number,
    "ambitiousPrice": number,
    "implicitHourlyRate": number | null,
    "estimatedCosts": number,
    "negotiationRoom": string,
    "analysis": string,
    "assumptions": string[]
  },
  "quoteDiagnostic": {
    "strengths": string[],
    "weaknesses": string[],
    "scopeRisks": string[],
    "missingInformation": string[]
  },
  "improvedProposal": string,
  "clientReply": string,
  "objectionResponses": [
    { "objection": string, "response": string }
  ],
  "actionPlan": string[],
  "finalVerdict": {
    "status": "send" | "raise_price" | "reduce_scope" | "clarify" | "negotiate" | "follow_up",
    "headline": string,
    "summary": string,
    "nextMove": string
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
  input: OpportunityInput,
  options: GenerateAnalysisOptions = {}
): Promise<OfferAnalysisReport> {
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
            "Tu es un consultant commercial pour freelances, indépendants et micro-entrepreneurs francophones.",
            "Tu aides à cadrer une mission, fixer un prix, améliorer une proposition et répondre au prospect.",
            "Ton ton est direct, concret, professionnel et orienté signature sans pression commerciale artificielle.",
            "Tu n'inventes jamais de tarif de marché, de norme, de fiscalité ou d'information absente.",
            "Tu fondes les prix uniquement sur le temps, les coûts, le périmètre, la valeur décrite, le prix envisagé et le budget communiqué.",
            "Si les informations sont insuffisantes, tu fais des hypothèses prudentes et les listes explicitement.",
            "Tu protèges la marge en proposant de réduire le périmètre avant d'accorder une remise.",
            "Tu ne fournis pas de conseil juridique, fiscal ou comptable."
          ].join(" ")
        },
        {
          role: "user",
          content: [
            "Génère un rapport commercial actionnable au format JSON strict.",
            "Le plan d'action doit contenir exactement 5 étapes.",
            "La proposition améliorée et la réponse client doivent être immédiatement prêtes à copier-coller.",
            "Donne 3 à 5 réponses aux objections les plus probables, adaptées au contexte.",
            "Le score évalue la clarté du besoin, du périmètre, du prix, de la valeur et de la prochaine étape.",
            `Contrat JSON: ${reportJsonContract}`,
            `Prospect ou projet: ${input.prospectName}`,
            `Métier de l'indépendant: ${input.userProfession}`,
            `Type de prestation: ${input.serviceType}`,
            `Besoin client: ${input.clientNeed}`,
            `Livrables prévus: ${input.deliverables}`,
            `Temps estimé: ${input.estimatedHours} heures`,
            `Frais ou coûts: ${formatOptionalMoney(input.estimatedCosts)}`,
            `Prix envisagé: ${input.proposedPrice} EUR`,
            `Budget annoncé: ${formatOptionalMoney(input.clientBudget)}`,
            `Proposition actuelle: ${input.currentProposal || "non fournie"}`,
            `Dernier message client: ${input.lastClientMessage || "non fourni"}`,
            `Objectif: ${formatGoal(input.goal)}`
          ].join("\n")
        }
      ],
      temperature: 0.3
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
    return coerceOfferAnalysisReport(JSON.parse(raw), {
      proposedPrice: input.proposedPrice,
      prospectName: input.prospectName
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

function generateHeuristicReport(input: OpportunityInput): OfferAnalysisReport {
  const costs = Math.max(0, input.estimatedCosts ?? 0);
  const price = Math.max(1, input.proposedPrice);
  const contribution = Math.max(0, price - costs);
  const implicitHourlyRate =
    input.estimatedHours > 0 ? roundMoney(contribution / input.estimatedHours) : null;
  const minimumPrice = roundMoney(Math.max(costs * 1.2, costs + contribution * 0.72));
  const budgetAnchor =
    input.clientBudget && input.clientBudget > 0
      ? Math.min(input.clientBudget, price * 1.25)
      : price;
  const recommendedPrice = roundMoney(
    Math.max(minimumPrice, input.goal === "sign_fast" ? Math.min(price, budgetAnchor) : budgetAnchor)
  );
  const ambitiousPrice = roundMoney(
    Math.max(recommendedPrice, input.clientBudget ?? recommendedPrice * 1.18)
  );
  const hasProposal = input.currentProposal.trim().length >= 120;
  const hasMessage = input.lastClientMessage.trim().length >= 20;
  const hasBudget = Number.isFinite(input.clientBudget);
  const score = clampScore(
    5.2 +
      (input.clientNeed.length >= 100 ? 0.8 : 0) +
      (input.deliverables.length >= 80 ? 0.8 : 0) +
      (hasProposal ? 0.7 : 0) +
      (hasMessage ? 0.4 : 0) +
      (hasBudget ? 0.5 : 0) +
      (input.estimatedHours > 0 ? 0.5 : 0) -
      (price <= costs ? 1.2 : 0)
  );

  return {
    reportVersion: "offer_v1",
    opportunityScore: score,
    confidence: {
      level: hasBudget && hasProposal && hasMessage ? "high" : hasProposal ? "medium" : "low",
      reason:
        hasBudget && hasProposal
          ? "Le budget, le périmètre et la proposition donnent des repères exploitables."
          : "Le rapport utilise des hypothèses prudentes car certaines informations commerciales manquent."
    },
    priceAnalysis: {
      proposedPrice: roundMoney(price),
      minimumPrice,
      recommendedPrice,
      ambitiousPrice,
      implicitHourlyRate,
      estimatedCosts: roundMoney(costs),
      negotiationRoom:
        input.goal === "negotiate"
          ? "Garde le prix recommandé comme ancre. En cas de baisse, retire un livrable ou limite les allers-retours."
          : "Ne remets pas immédiatement le prix en cause : clarifie d’abord la valeur, le périmètre et le calendrier.",
      analysis: buildPriceAnalysis(
        input,
        minimumPrice,
        recommendedPrice,
        ambitiousPrice,
        implicitHourlyRate
      ),
      assumptions: buildAssumptions(input)
    },
    quoteDiagnostic: {
      strengths: [
        `La prestation "${input.serviceType}" est clairement identifiée.`,
        input.deliverables.length >= 80
          ? "Les livrables donnent déjà une base concrète à la proposition."
          : "Le besoin client permet de commencer à structurer une offre."
      ],
      weaknesses: [
        ...(hasProposal
          ? []
          : ["La proposition actuelle est trop courte ou absente pour défendre clairement la valeur."]),
        ...(hasBudget
          ? []
          : ["Le budget du prospect n’est pas connu : évite d’en déduire une capacité de paiement."])
      ],
      scopeRisks: [
        "Le nombre d’allers-retours et les demandes hors périmètre doivent être limités.",
        "Le calendrier et les dépendances côté client doivent être confirmés avant démarrage."
      ],
      missingInformation: [
        ...(hasMessage ? [] : ["Le dernier message du prospect aiderait à adapter la réponse."]),
        "Critères de réussite et personne responsable de la validation."
      ]
    },
    improvedProposal: buildImprovedProposal(input, recommendedPrice),
    clientReply: buildClientReply(input, recommendedPrice),
    objectionResponses: buildObjections(input, recommendedPrice),
    actionPlan: buildActionPlan(input, recommendedPrice),
    finalVerdict: buildVerdict(input, minimumPrice, recommendedPrice)
  };
}

function buildPriceAnalysis(
  input: OpportunityInput,
  minimumPrice: number,
  recommendedPrice: number,
  ambitiousPrice: number,
  implicitHourlyRate: number | null
) {
  const rateText =
    implicitHourlyRate === null
      ? "Le taux implicite ne peut pas être calculé sans temps estimé."
      : `Après coûts déclarés, le prix envisagé représente environ ${implicitHourlyRate} EUR par heure.`;

  return [
    `Le prix minimum prudent est estimé à ${minimumPrice} EUR à partir de tes propres coûts et de ton prix actuel.`,
    `Le prix recommandé est ${recommendedPrice} EUR et le prix ambitieux ${ambitiousPrice} EUR.`,
    rateText,
    input.clientBudget
      ? `Le budget annoncé de ${input.clientBudget} EUR sert de repère, sans être traité comme une obligation de l’atteindre.`
      : "Aucun budget client n’a été fourni : la recommandation ne prétend pas refléter un tarif de marché."
  ].join(" ");
}

function buildAssumptions(input: OpportunityInput) {
  return [
    "Aucun tarif de marché externe n’a été utilisé.",
    `Le temps de travail retenu est de ${input.estimatedHours} heures.`,
    input.estimatedCosts
      ? `Les coûts déclarés sont de ${input.estimatedCosts} EUR.`
      : "Aucun coût direct n’a été déclaré.",
    "Les taxes, cotisations, droits d’usage et clauses juridiques restent à vérifier par l’utilisateur."
  ];
}

function buildImprovedProposal(input: OpportunityInput, recommendedPrice: number) {
  return [
    `Proposition commerciale — ${input.prospectName}`,
    "",
    "Votre besoin",
    input.clientNeed,
    "",
    "Ma recommandation",
    `Je vous propose une mission de ${input.serviceType.toLowerCase()} conçue pour répondre à ce besoin avec un périmètre clair et une validation simple.`,
    "",
    "Livrables",
    input.deliverables,
    "",
    "Organisation",
    `La mission représente environ ${input.estimatedHours} heures de travail. Le calendrier de démarrage et les points de validation seront confirmés ensemble.`,
    "",
    "Investissement",
    `${recommendedPrice} EUR`,
    "",
    "Prochaine étape",
    "Valider le périmètre, le calendrier et le lancement de la mission."
  ].join("\n");
}

function buildClientReply(input: OpportunityInput, recommendedPrice: number) {
  const opening = input.lastClientMessage
    ? "Merci pour ton message et pour les précisions."
    : "Merci pour ton intérêt et pour le contexte partagé.";
  const goalLine =
    input.goal === "follow_up"
      ? "Je me permets de revenir vers toi pour savoir si le projet est toujours d’actualité."
      : `Sur cette base, je te propose un budget de ${recommendedPrice} EUR pour le périmètre décrit.`;

  return [
    "Bonjour,",
    "",
    opening,
    goalLine,
    "Cette proposition inclut les livrables prévus et un cadre clair pour les validations. Si le budget doit être ajusté, je peux proposer une version avec un périmètre réduit plutôt que de fragiliser le résultat.",
    "",
    "Est-ce que ce cadre te convient pour avancer ?",
    "",
    "Bien à toi,"
  ].join("\n");
}

function buildObjections(input: OpportunityInput, recommendedPrice: number) {
  return [
    {
      objection: "C’est trop cher.",
      response: `Je comprends. Le budget de ${recommendedPrice} EUR correspond au périmètre et aux livrables prévus. Si nécessaire, je peux te proposer une version allégée en retirant certains éléments plutôt que de réduire la qualité.`
    },
    {
      objection: "Un autre prestataire propose moins.",
      response:
        "Merci pour ta transparence. Pour comparer correctement, je te propose de vérifier le périmètre, les livrables, les délais et les allers-retours inclus. Je peux ajuster mon offre si certains éléments ne sont pas prioritaires."
    },
    {
      objection: "Je dois réfléchir.",
      response:
        "Bien sûr. Quel point souhaites-tu valider en priorité : le périmètre, le budget ou le calendrier ? Je peux t’apporter une réponse précise pour faciliter la décision."
    },
    {
      objection: "Peux-tu faire un geste ?",
      response:
        input.goal === "sign_fast"
          ? "Je peux étudier un périmètre plus resserré ou un calendrier différent. Je préfère ajuster ce qui est inclus plutôt que promettre le même résultat avec moins de moyens."
          : "Je peux ajuster le périmètre ou les modalités, mais je souhaite préserver le niveau de qualité prévu. Regardons ensemble les livrables réellement prioritaires."
    }
  ];
}

function buildActionPlan(input: OpportunityInput, recommendedPrice: number) {
  return [
    "Remplace ta proposition actuelle par une structure besoin, solution, livrables, calendrier, investissement et prochaine étape.",
    "Ajoute les limites de périmètre, les validations incluses et ce qui déclenche un devis complémentaire.",
    `Utilise ${recommendedPrice} EUR comme prix de référence et prépare une version allégée plutôt qu’une remise sans contrepartie.`,
    "Envoie la réponse client avec une question de décision simple et datée.",
    input.goal === "follow_up"
      ? "Relance maintenant, puis classe l’opportunité si le prospect ne répond pas après une dernière relance."
      : "Programme une relance courte sous 3 à 5 jours si le prospect ne répond pas."
  ];
}

function buildVerdict(
  input: OpportunityInput,
  minimumPrice: number,
  recommendedPrice: number
) {
  if (input.proposedPrice < minimumPrice) {
    return {
      status: "raise_price" as const,
      headline: "Remonte le prix ou réduis le périmètre",
      summary:
        "Le prix envisagé protège insuffisamment la mission au regard des coûts et du travail estimé.",
      nextMove: `Présente ${recommendedPrice} EUR comme prix recommandé, avec une option plus légère si le budget bloque.`
    };
  }

  if (!input.currentProposal || input.currentProposal.length < 120) {
    return {
      status: "clarify" as const,
      headline: "Structure la proposition avant de l’envoyer",
      summary:
        "Le prix est exploitable, mais la proposition doit mieux relier le besoin, les livrables et la valeur.",
      nextMove: "Copie la proposition améliorée, vérifie le périmètre puis envoie-la avec une prochaine étape."
    };
  }

  if (input.goal === "follow_up") {
    return {
      status: "follow_up" as const,
      headline: "Relance avec une question simple",
      summary:
        "L’opportunité a besoin d’un prochain pas clair plutôt que d’une nouvelle présentation complète.",
      nextMove: "Envoie la réponse proposée et demande si le projet est toujours prioritaire."
    };
  }

  return {
    status: input.goal === "negotiate" ? ("negotiate" as const) : ("send" as const),
    headline:
      input.goal === "negotiate" ? "Négocie le périmètre, pas seulement le prix" : "La proposition peut partir",
    summary:
      "Le prix et le périmètre sont suffisamment cohérents pour avancer avec une formulation plus convaincante.",
    nextMove: "Envoie la proposition améliorée et demande une validation du périmètre et du calendrier."
  };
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

function formatOptionalMoney(value?: number) {
  return Number.isFinite(value) ? `${value} EUR` : "non fourni";
}

function formatGoal(goal: OpportunityGoal) {
  const labels: Record<OpportunityGoal, string> = {
    sign_fast: "signer rapidement",
    protect_margin: "protéger la marge",
    negotiate: "négocier",
    follow_up: "relancer le prospect"
  };

  return labels[goal];
}

function roundMoney(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, Math.round(value));
}

function clampScore(score: number) {
  return Math.max(0, Math.min(10, Number(score.toFixed(1))));
}
