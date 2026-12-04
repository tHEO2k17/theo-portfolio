"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { resolveLegacyHashRedirect } from "@/lib/legacy-hash-redirect";

/** Sends old single-page hash links (/#projects) to their current routes. */
export function LegacyHashRedirect() {
  const router = useRouter();

  useEffect(() => {
    const target = resolveLegacyHashRedirect(window.location.hash);
    if (!target) return;
    const id = window.requestAnimationFrame(() => router.replace(target));
    return () => window.cancelAnimationFrame(id);
  }, [router]);

  return null;
}
