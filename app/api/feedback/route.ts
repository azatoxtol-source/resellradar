import { NextResponse } from "next/server";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const allowedCategories = new Set(["report", "bug", "idea", "other"]);

type FeedbackPayload = {
  analysisId?: unknown;
  rating?: unknown;
  category?: unknown;
  message?: unknown;
  pagePath?: unknown;
};

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as FeedbackPayload | null;

  if (!payload) {
    return NextResponse.json({ error: "Retour invalide." }, { status: 400 });
  }

  const rating = Number(payload.rating);
  const category = String(payload.category ?? "");
  const message = String(payload.message ?? "").trim();
  const pagePath = String(payload.pagePath ?? "").slice(0, 300);
  const requestedAnalysisId =
    typeof payload.analysisId === "string" && payload.analysisId ? payload.analysisId : null;

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Choisis une note entre 1 et 5." }, { status: 400 });
  }

  if (!allowedCategories.has(category)) {
    return NextResponse.json({ error: "Choisis un sujet de retour valide." }, { status: 400 });
  }

  if (message.length < 10 || message.length > 2000) {
    return NextResponse.json(
      { error: "Ton retour doit contenir entre 10 et 2 000 caractères." },
      { status: 400 }
    );
  }

  if (getSupabaseConfigStatus() === "demo") {
    return NextResponse.json({ success: true, demo: true });
  }

  if (getSupabaseConfigStatus() !== "configured") {
    return NextResponse.json(
      { error: "Configuration Supabase incomplète." },
      { status: 500 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError
  } = await supabase!.auth.getUser();

  if (authError && !isAuthSessionMissingError(authError)) {
    return NextResponse.json(
      { error: "Supabase ne répond pas. Réessaie dans quelques instants." },
      { status: 503 }
    );
  }

  if (!user) {
    return NextResponse.json(
      { error: "Connecte-toi pour envoyer ton retour bêta." },
      { status: 401 }
    );
  }

  let analysisId: string | null = null;
  if (requestedAnalysisId) {
    const { data } = await supabase!
      .from("analyses")
      .select("id")
      .eq("id", requestedAnalysisId)
      .eq("user_id", user.id)
      .maybeSingle();

    analysisId = data?.id ?? null;
  }

  const { error } = await supabase!.from("beta_feedback").insert({
    user_id: user.id,
    analysis_id: analysisId,
    rating,
    category,
    message,
    page_path: pagePath || null
  });

  if (error) {
    console.error("[ResellRadar][BetaFeedback] Insert failed", {
      code: error.code,
      message: error.message
    });
    return NextResponse.json(
      { error: "Impossible d’enregistrer ton retour. Réessaie dans quelques instants." },
      { status: 503 }
    );
  }

  return NextResponse.json({ success: true });
}
