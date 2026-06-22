import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";
import { Reveal } from "@/components/Reveal";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;

  return (
    <div className="mx-auto max-w-md px-4 py-20 sm:px-6">
      <Reveal>
        <div className="accent-rule" />
        <h1 className="mt-4 font-heading text-3xl text-secondary">Welcome back</h1>
        <p className="mt-2 text-muted-foreground">Sign in to manage your bookings.</p>
      </Reveal>

      {registered && (
        <Reveal delay={80}>
          <p className="mt-4 rounded-md bg-muted p-3 text-sm text-secondary">
            Account created. Check your email to confirm, then sign in.
          </p>
        </Reveal>
      )}

      <Reveal delay={120} className="mt-8 rounded-xl border border-border bg-card p-8 shadow-sm">
        <LoginForm />
      </Reveal>

      <Reveal delay={200}>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-secondary underline">
            Create one
          </Link>
        </p>
      </Reveal>
    </div>
  );
}
