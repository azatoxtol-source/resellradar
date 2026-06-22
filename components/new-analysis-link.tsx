"use client";

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlusCircle } from "lucide-react";

type NewAnalysisLinkProps = {
  children?: ReactNode;
  className: string;
};

export function NewAnalysisLink({
  children = "Nouvelle opportunité",
  className
}: NewAnalysisLinkProps) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    router.push(`/dashboard/new-opportunity?fresh=${Date.now()}`);
  }

  return (
    <Link
      href="/dashboard/new-opportunity"
      onClick={handleClick}
      className={className}
      data-testid="new-opportunity-link"
    >
      <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      {children}
    </Link>
  );
}
