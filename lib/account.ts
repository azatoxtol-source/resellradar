import type { SupabaseClient, User } from "@supabase/supabase-js";
import { demoAnalyses } from "@/lib/demo-data";
import { coerceAnalysisReport } from "@/lib/report-utils";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StoredAnalysis, UsageState, UserPlan, UserProfile } from "@/lib/types";

export const FREE_ANALYSIS_LIMIT = 3;
export const PRO_ANALYSIS_LIMIT = 50;

export class SupabaseDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseDataError";
  }
}

type AnalysisRow = {
  id: string;
  created_at: string;
  item_name: string;
  item_type: string | null;
  brand: string | null;
  size_label: string | null;
  item_condition: string | null;
  category: string;
  current_price: number | string;
  sale_goal: "fast" | "margin" | null;
  report: unknown;
};

type ProfileRow = {
  id: string;
  plan: string | null;
};

export type AccountData = {
  user: Pick<User, "id" | "email"> | null;
  profile: UserProfile;
  usage: UsageState;
  analyses: StoredAnalysis[];
};

export function buildUsageState(
  plan: UserPlan,
  analysisCount: number,
  isDemoMode = false
): UsageState {
  const planLimit = getPlanAnalysisLimit(plan);

  return {
    plan,
    analysisCount,
    planLimit,
    remainingAnalyses: Math.max(0, planLimit - analysisCount),
    resetsAt: getNextMonthStart().toISOString(),
    isLimitReached: analysisCount >= planLimit,
    isDemoMode
  };
}

export function getPlanAnalysisLimit(plan: UserPlan) {
  return plan === "pro" ? PRO_ANALYSIS_LIMIT : FREE_ANALYSIS_LIMIT;
}

export async function getDashboardAccountData(): Promise<AccountData> {
  const configStatus = getSupabaseConfigStatus();

  if (configStatus === "demo") {
    return {
      user: null,
      profile: { id: "demo-user", email: "demo@resellradar.local", plan: "free" },
      usage: buildUsageState("free", demoAnalyses.length, true),
      analyses: demoAnalyses
    };
  }

  if (configStatus === "invalid") {
    throw new SupabaseDataError(
      "Configuration Supabase incomplète. Vérifie les variables d'environnement."
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase server client is unavailable.");
  }

  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) {
    throw new SupabaseDataError("Impossible de vérifier la session Supabase.");
  }

  if (!user) {
    return {
      user: null,
      profile: { id: "", plan: "free" },
      usage: buildUsageState("free", 0),
      analyses: []
    };
  }

  const profile = await ensureUserProfile(supabase, user);
  const [analyses, analysisCount] = await Promise.all([
    fetchUserAnalyses(supabase, user.id),
    countUserAnalyses(supabase, user.id)
  ]);

  return {
    user: { id: user.id, email: user.email },
    profile,
    usage: buildUsageState(profile.plan, analysisCount),
    analyses
  };
}

export async function ensureUserProfile(
  supabase: SupabaseClient,
  user: Pick<User, "id" | "email">
): Promise<UserProfile> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, plan")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new SupabaseDataError("Impossible de charger le plan utilisateur.");
  }

  if (data) {
    const profile = data as ProfileRow;
    return {
      id: profile.id,
      email: user.email,
      plan: normalizePlan(profile.plan)
    };
  }

  const { data: created, error: createError } = await supabase
    .from("profiles")
    .insert({ id: user.id, plan: "free" })
    .select("id, plan")
    .single();

  if (createError) {
    throw new SupabaseDataError("Impossible de créer le profil utilisateur.");
  }

  if (created) {
    const profile = created as ProfileRow;
    return {
      id: profile.id,
      email: user.email,
      plan: normalizePlan(profile.plan)
    };
  }

  return {
    id: user.id,
    email: user.email,
    plan: "free"
  };
}

export async function countUserAnalyses(supabase: SupabaseClient, userId: string) {
  const monthStart = getCurrentMonthStart().toISOString();
  const { count, error } = await supabase
    .from("analyses")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", monthStart);

  if (error) {
    throw new SupabaseDataError("Impossible de vérifier le quota d'analyses.");
  }

  return count ?? 0;
}

function getCurrentMonthStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

function getNextMonthStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
}

export async function fetchUserAnalyses(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("analyses")
    .select(
      "id, created_at, item_name, item_type, brand, size_label, item_condition, category, current_price, sale_goal, report"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new SupabaseDataError("Impossible de charger l'historique des analyses.");
  }

  return ((data ?? []) as AnalysisRow[]).map(mapAnalysisRow);
}

export function mapAnalysisRow(row: AnalysisRow): StoredAnalysis {
  const currentPrice = Number(row.current_price);

  return {
    id: row.id,
    createdAt: row.created_at,
    itemName: row.item_name,
    itemType: row.item_type ?? undefined,
    brand: row.brand ?? undefined,
    sizeLabel: row.size_label ?? undefined,
    itemCondition: row.item_condition ?? undefined,
    category: row.category,
    currentPrice: Number.isFinite(currentPrice) ? currentPrice : 0,
    saleGoal: row.sale_goal === "margin" ? "margin" : "fast",
    report: coerceAnalysisReport(row.report, {
      currentPrice: Number.isFinite(currentPrice) ? currentPrice : 0,
      itemName: row.item_name,
      category: row.category
    })
  };
}

function normalizePlan(plan: string | null | undefined): UserPlan {
  return plan === "pro" ? "pro" : "free";
}
