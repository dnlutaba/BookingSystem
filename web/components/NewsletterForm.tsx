'use client'

import { useState } from "react";
import { subscribeToNewsletter } from "@/app/newsletter/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "submitting" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setState("submitting");
    setError(null);
    const result = await subscribeToNewsletter(formData);
    if (result.error) {
      setError(result.error);
      setState("idle");
      return;
    }
    setState("done");
  }

  if (state === "done") {
    return <p className="text-sm text-secondary-foreground/80">You&apos;re on the list — thank you.</p>;
  }

  return (
    <form action={handleSubmit} className="flex max-w-sm flex-col gap-2 sm:flex-row">
      <Input
        type="email"
        name="email"
        placeholder="Email address"
        required
        className="border-white/20 bg-white/5 text-white placeholder:text-secondary-foreground/50"
      />
      <Button type="submit" variant="outline" disabled={state === "submitting"} className="border-white text-white hover:bg-white hover:text-secondary">
        {state === "submitting" ? "Signing up..." : "Sign Up"}
      </Button>
      {error && <p className="text-sm text-red-300">{error}</p>}
    </form>
  );
}
