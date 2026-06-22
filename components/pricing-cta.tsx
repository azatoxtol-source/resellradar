"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PricingPlan } from "@/lib/types";

type PricingCtaProps = {
  plan: PricingPlan["key"];
  highlighted?: boolean;
};

export function PricingCta({ plan, highlighted }: PricingCtaProps) {
  if (plan === "free") {
    return (
      <Link
        href="/signup?next=/dashboard/new-opportunity"
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:border-ink/30"
      >
        Créer mon compte gratuit
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled
      className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
        highlighted
          ? "cursor-not-allowed bg-white/14 text-white/72"
          : "cursor-not-allowed border border-line bg-ink/72 text-white"
      }`}
      title="Le paiement Pro sera activé lors du lancement commercial."
    >
      Paiement Pro bientôt disponible
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
