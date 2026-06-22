import { NextResponse } from "next/server";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { AnalysisGenerationError, generateAnalysisReport } from "@/lib/analysis";
import {
  buildUsageState,
  countUserAnalyses,
  ensureUserProfile,
  getPlanAnalysisLimit,
  SupabaseDataError
} from "@/lib/account";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  OpportunityGoal,
  OpportunityInput,
  StoredAnalysis,
  UserPlan
} from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    return await createAnalysis(request);
  } catch (error) {
    if (error instanceof AnalysisGenerationError) {
      console.error("[OffrePilot][OpenAI] Opportunity analysis failed", {
        httpStatus: error.diagnostics.httpStatus,
        errorCode: error.diagnostics.errorCode,
        errorMessage: error.diagnostics.errorMessage,
        model: error.diagnostics.model,
        apiKeyPresent: error.diagnostics.apiKeyPresent
      });

      return NextResponse.json(
        { code: error.code, error: error.message },
        { status: error.code === "OPENAI_CONFIG_ERROR" ? 500 : 503 }
      );
    }

    if (error instanceof SupabaseDataError) {
      return NextResponse.json(
        { code: "SUPABASE_UNAVAILABLE", error: error.message },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        code: "INTERNAL_ERROR",
        error: "Une erreur inattendue empêche la création du rapport."
      },
      { status: 500 }
    );
  }
}

async function createAnalysis(request: Request) {
  const configStatus = getSupabaseConfigStatus();

  if (configStatus === "invalid") {
    return NextResponse.json(
      {
        code: "SUPABASE_CONFIG_ERROR",
        error:
          "Configuration Supabase incomplète. Vérifie NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY."
      },
      { status: 500 }
    );
  }

  const formData = await request.formData();
  const input = parseOpportunityForm(formData);
  const validationError = validateOpportunityInput(input);

  if (validationError) {
    return NextResponse.json(
      { code: "INVALID_ANALYSIS_INPUT", error: validationError },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  let userId: string | null = null;
  let plan: UserPlan = "free";
  let analysisCount = 0;

  if (configStatus === "configured") {
    if (!supabase) {
      throw new SupabaseDataError("Supabase est indisponible.");
    }

    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError && !isAuthSessionMissingError(authError)) {
      throw new SupabaseDataError("Impossible de vérifier la session utilisateur.");
    }

    if (!user) {
      return NextResponse.json(
        { code: "AUTH_REQUIRED", error: "Connecte-toi pour analyser une opportunité." },
        { status: 401 }
      );
    }

    userId = user.id;
    const profile = await ensureUserProfile(supabase, user);
    plan = profile.plan;
    analysisCount = await countUserAnalyses(supabase, user.id);
    const planLimit = getPlanAnalysisLimit(plan);

    if (analysisCount >= planLimit) {
      return NextResponse.json(
        {
          code: "PLAN_LIMIT_REACHED",
          error:
            plan === "free"
              ? "Tu as utilisé tes 3 analyses gratuites ce mois-ci."
              : "Tu as utilisé tes 30 analyses Pro ce mois-ci.",
          usage: buildUsageState(plan, analysisCount)
        },
        { status: 403 }
      );
    }
  }

  const report = await generateAnalysisReport(input, {
    allowHeuristicFallback: configStatus === "demo"
  });
  const analysis: StoredAnalysis = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    prospectName: input.prospectName,
    userProfession: input.userProfession,
    serviceType: input.serviceType,
    proposedPrice: input.proposedPrice,
    goal: input.goal,
    reportVersion: "offer_v1",
    inputPayload: input,
    report
  };

  if (supabase && userId) {
    const { error } = await persistAnalysis(supabase, userId, analysis, input);

    if (error) {
      if (error.message.includes("ANALYSIS_MONTHLY_LIMIT_REACHED")) {
        return NextResponse.json(
          {
            code: "PLAN_LIMIT_REACHED",
            error:
              plan === "free"
                ? "Tu as utilisé tes 3 analyses gratuites ce mois-ci."
                : "Tu as utilisé tes 30 analyses Pro ce mois-ci.",
            usage: buildUsageState(plan, getPlanAnalysisLimit(plan))
          },
          { status: 403 }
        );
      }

      throw new SupabaseDataError(
        "Le rapport a été généré mais Supabase n'a pas pu le sauvegarder."
      );
    }
  }

  return NextResponse.json({
    analysis,
    usage: supabase && userId ? buildUsageState(plan, analysisCount + 1) : undefined
  });
}

function validateOpportunityInput(input: OpportunityInput) {
  if (
    !input.prospectName ||
    !input.userProfession ||
    !input.serviceType ||
    !input.clientNeed ||
    !input.deliverables
  ) {
    return "Complète les informations obligatoires de l’opportunité.";
  }

  if (!Number.isFinite(input.estimatedHours) || input.estimatedHours <= 0) {
    return "Le temps de travail estimé doit être supérieur à 0.";
  }

  if (!Number.isFinite(input.proposedPrice) || input.proposedPrice <= 0) {
    return "Le prix envisagé doit être supérieur à 0.";
  }

  return null;
}

function parseOpportunityForm(formData: FormData): OpportunityInput {
  const goal = parseGoal(String(formData.get("goal") ?? "sign_fast"));

  return {
    prospectName: String(formData.get("prospectName") ?? "").trim(),
    userProfession: String(formData.get("userProfession") ?? "").trim(),
    serviceType: String(formData.get("serviceType") ?? "").trim(),
    clientNeed: String(formData.get("clientNeed") ?? "").trim(),
    deliverables: String(formData.get("deliverables") ?? "").trim(),
    estimatedHours: parseRequiredNumber(formData.get("estimatedHours")),
    estimatedCosts: parseOptionalNumber(formData.get("estimatedCosts")),
    proposedPrice: parseRequiredNumber(formData.get("proposedPrice")),
    clientBudget: parseOptionalNumber(formData.get("clientBudget")),
    currentProposal: String(formData.get("currentProposal") ?? "").trim(),
    lastClientMessage: String(formData.get("lastClientMessage") ?? "").trim(),
    goal
  };
}

function parseGoal(value: string): OpportunityGoal {
  if (
    value === "protect_margin" ||
    value === "negotiate" ||
    value === "follow_up"
  ) {
    return value;
  }

  return "sign_fast";
}

function parseRequiredNumber(value: FormDataEntryValue | null) {
  const parsed = Number.parseFloat(String(value ?? "0"));
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseOptionalNumber(value: FormDataEntryValue | null) {
  const parsed = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : undefined;
}

async function persistAnalysis(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  userId: string,
  analysis: StoredAnalysis,
  input: OpportunityInput
) {
  const legacyCompatibleRow = {
    id: analysis.id,
    user_id: userId,
    item_name: input.prospectName,
    item_type: input.serviceType,
    brand: input.userProfession,
    size_label: null,
    item_condition: formatGoalForLegacyColumn(input.goal),
    category: input.serviceType,
    current_price: input.proposedPrice,
    purchase_price: input.estimatedCosts,
    current_description: input.clientNeed,
    competitors: [],
    observed_favorites: null,
    observed_views: null,
    sale_goal: input.goal,
    photo_summary: [],
    report: analysis.report
  };

  const firstAttempt = await supabase.from("analyses").insert({
    ...legacyCompatibleRow,
    report_version: "offer_v1",
    input_payload: input
  });

  if (!firstAttempt.error || !isMissingMigrationColumnError(firstAttempt.error.message)) {
    return firstAttempt;
  }

  return supabase.from("analyses").insert(legacyCompatibleRow);
}

function isMissingMigrationColumnError(message: string) {
  return (
    message.includes("report_version") ||
    message.includes("input_payload") ||
    message.includes("schema cache")
  );
}

function formatGoalForLegacyColumn(goal: OpportunityGoal) {
  const labels: Record<OpportunityGoal, string> = {
    sign_fast: "signer rapidement",
    protect_margin: "protéger la marge",
    negotiate: "négocier",
    follow_up: "relancer"
  };

  return labels[goal];
}
