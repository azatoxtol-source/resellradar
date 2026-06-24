"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock3, LayoutDashboard } from "lucide-react";

const tabs = [
  { href: "/dashboard", label: "Vue d’ensemble", icon: LayoutDashboard },
  { href: "/dashboard/history", label: "Historique", icon: Clock3 }
];

const pageTitles: Record<string, string> = {
  "/dashboard": "Tableau de bord",
  "/dashboard/history": "Historique des opportunités",
  "/dashboard/new-opportunity": "Nouvelle opportunité",
  "/dashboard/new-analysis": "Nouvelle opportunité"
};

export function DashboardHeader() {
  const pathname = usePathname();
  const title = pageTitles[pathname] ?? "Tableau de bord";

  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <p className="eyebrow">
          Espace commercial
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal text-ink sm:text-4xl">
          {title}
        </h1>
      </div>
      <nav
        aria-label="Navigation du dashboard"
        className="flex gap-2 overflow-x-auto rounded-lg border border-white/15 bg-panel p-1"
      >
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-chrome text-void"
                  : "text-white/68 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <tab.icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
