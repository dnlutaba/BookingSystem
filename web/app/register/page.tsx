import Link from "next/link";
import { RegisterForm } from "@/components/RegisterForm";
import { Reveal } from "@/components/Reveal";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 sm:px-6">
      <Reveal>
        <div className="accent-rule" />
        <h1 className="mt-4 font-heading text-3xl text-secondary">Create your account</h1>
        <p className="mt-2 text-muted-foreground">
          Save your details for faster bookings next time.
        </p>
      </Reveal>

      <Reveal delay={120} className="mt-8 rounded-xl border border-border bg-card p-8 shadow-sm">
        <RegisterForm />
      </Reveal>

      <Reveal delay={200}>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-secondary underline">
            Sign in
          </Link>
        </p>
      </Reveal>
    </div>
  );
}
