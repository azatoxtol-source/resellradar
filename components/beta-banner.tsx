import Link from "next/link";
import { FlaskConical, MessageSquareText } from "lucide-react";

export function BetaBanner() {
  return (
    <div className="border-b border-amber/50 bg-amber/20">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 py-2.5 text-sm sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p className="flex items-center gap-2 font-semibold text-ink">
          <FlaskConical className="h-4 w-4 shrink-0 text-coral" aria-hidden="true" />
          ResellRadar est en bêta : tes retours nous aident à améliorer les prochains rapports.
        </p>
        <Link
          href="/beta"
          className="inline-flex w-fit items-center gap-2 font-semibold text-moss underline underline-offset-4"
        >
          <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          Donner mon avis
        </Link>
      </div>
    </div>
  );
}
