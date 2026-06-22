'use client'

import { Mail } from "lucide-react";

export function NewsletterBadge() {
  return (
    <button
      type="button"
      onClick={() => document.getElementById("newsletter")?.scrollIntoView({ behavior: "smooth" })}
      aria-label="Sign up for exclusive offers"
      className="fixed bottom-6 right-6 z-30 hidden size-20 flex-col items-center justify-center rounded-full border border-secondary/30 bg-card text-center shadow-md transition-transform hover:scale-105 sm:flex"
    >
      <Mail className="size-4 text-secondary" />
      <span className="mt-1 text-[8px] font-semibold tracking-[0.1em] text-secondary uppercase">
        Sign Up
        <br />
        Offers
      </span>
    </button>
  );
}
