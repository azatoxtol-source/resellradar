"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createSupabaseBrowserClient, hasSupabaseBrowserEnv } from "@/lib/supabase/browser";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    if (hasSupabaseBrowserEnv()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }

    localStorage.removeItem("offrepilot_demo_session");
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="inline-flex rounded-lg p-2 text-white/60 transition hover:bg-white/[0.06] hover:text-white"
      title="Déconnexion"
      aria-label="Déconnexion"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
