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
import type { AnalysisInput, CompetitorInput, StoredAnalysis, UserPlan } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    return await createAnalysis(request);
  } catch (error) {
    if (error instanceof AnalysisGenerationError) {
      console.error("[ResellRadar][OpenAI] Analysis generation failed", {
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
  const input = parseAnalysisForm(formData);
  const validationError = validateAnalysisInput(input);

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
        { code: "AUTH_REQUIRED", error: "Connecte-toi pour lancer une analyse." },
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
              : "Tu as utilisé tes 50 analyses Pro ce mois-ci.",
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
    itemName: input.itemName,
    itemType: input.itemType,
    brand: input.brand,
    sizeLabel: input.sizeLabel,
    itemCondition: input.itemCondition,
    category: input.category,
    currentPrice: input.currentPrice,
    saleGoal: input.saleGoal,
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
                : "Tu as utilisé tes 50 analyses Pro ce mois-ci.",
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

function validateAnalysisInput(input: AnalysisInput) {
  if (!input.itemName || !input.itemType || !input.category || !input.itemCondition) {
    return "Complète les informations obligatoires de l’article.";
  }

  if (!Number.isFinite(input.currentPrice) || input.currentPrice <= 0) {
    return "Le prix actuel doit être supérieur à 0.";
  }

  if (!input.currentDescription) {
    return "Ajoute une description actuelle, même courte.";
  }

  return null;
}

function parseAnalysisForm(formData: FormData): AnalysisInput {
  const competitors = parseCompetitors(String(formData.get("competitors") ?? ""));
  const currentPrice = Number.parseFloat(String(formData.get("currentPrice") ?? "0"));
  const purchasePrice = parseOptionalNumber(formData.get("purchasePrice"));
  const observedFavorites = parseOptionalNumber(formData.get("observedFavorites"));
  const observedViews = parseOptionalNumber(formData.get("observedViews"));
  const saleGoalValue = String(formData.get("saleGoal") ?? "fast");
  const photos = formData
    .getAll("photos")
    .filter((item): item is File => item instanceof File && item.size > 0)
    .map((file) => `${file.name} (${Math.round(file.size / 1024)} Ko)`);

  return {
    itemName: String(formData.get("itemName") ?? "").trim(),
    itemType: String(formData.get("itemType") ?? "").trim(),
    brand: String(formData.get("brand") ?? "").trim(),
    sizeLabel: String(formData.get("sizeLabel") ?? "").trim(),
    itemCondition: String(formData.get("itemCondition") ?? "").trim(),
    category: String(formData.get("category") ?? "").trim(),
    currentPrice: Number.isFinite(currentPrice) ? currentPrice : 0,
    purchasePrice,
    currentDescription: String(formData.get("currentDescription") ?? "").trim(),
    competitors,
    observedFavorites,
    observedViews,
    saleGoal: saleGoalValue === "margin" ? "margin" : "fast",
    photoSummary: photos
  };
}

function parseOptionalNumber(value: FormDataEntryValue | null) {
  const parsed = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseCompetitors(raw: string): CompetitorInput[] {
  return raw
    .split("\n")
    .map((line, index) => {
      const [labelAndMaybePrice, ...rest] = line.split("|");
      const normalizedLine = [labelAndMaybePrice, ...rest].join(" ").trim();
      const price = extractCurrencyPrice(normalizedLine);

      return {
        label: `Concurrent ${index + 1}`,
        price,
        notes: normalizedLine
      };
    })
    .filter((competitor) => competitor.notes.length > 0)
    .slice(0, 8);
}

function extractCurrencyPrice(value: string) {
  const match = value.match(/(?:€|eur)\s*(\d+(?:[,.]\d{1,2})?)|(\d+(?:[,.]\d{1,2})?)\s*(?:€|eur)/i);
  return match?.[1] ?? match?.[2];
}

async function persistAnalysis(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  userId: string,
  analysis: StoredAnalysis,
  input: AnalysisInput
) {
  return supabase.from("analyses").insert({
    id: analysis.id,
    user_id: userId,
    item_name: analysis.itemName,
    item_type: input.itemType,
    brand: input.brand,
    size_label: input.sizeLabel,
    item_condition: input.itemCondition,
    category: analysis.category,
    current_price: analysis.currentPrice,
    purchase_price: input.purchasePrice,
    current_description: input.currentDescription,
    competitors: input.competitors,
    observed_favorites: input.observedFavorites,
    observed_views: input.observedViews,
    sale_goal: input.saleGoal,
    photo_summary: input.photoSummary,
    report: analysis.report
  });
}
