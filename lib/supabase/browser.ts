"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";

export function hasSupabaseBrowserEnv() {
  return getSupabaseConfigStatus() === "configured";
}

export function createSupabaseBrowserClient() {
  if (getSupabaseConfigStatus() !== "configured") {
    throw new Error(
      "Configuration Supabase invalide : vérifie les variables publiques d'environnement."
    );
  }

  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
