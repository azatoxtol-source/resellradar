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
        className="secondary-action mt-6 w-full"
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
          : "cursor-not-allowed border border-white/10 bg-white/[0.04] text-white/60"
      }`}
      title="Le paiement Pro sera activé lors du lancement commercial."
    >
      Paiement Pro bientôt disponible
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
