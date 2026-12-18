"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function BackButton() {
  const router = useRouter();

  function handleBack() {
    let target = "/";
    try {
      const saved = sessionStorage.getItem("pokedex:returnUrl");
      if (saved && saved.startsWith("/") && !saved.startsWith("//")) {
        target = saved;
      }
    } catch {
      // Ignore storage errors
    }
    router.push(target);
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Back to Pokédex"
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
    >
      <ArrowLeft className="h-5 w-5" />
    </button>
  );
}
