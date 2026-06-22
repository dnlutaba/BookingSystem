'use client'

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type NavLink = { href: string; label: string };

export function Sidebar({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="fixed inset-y-0 left-0 z-40 flex w-14 flex-col items-center bg-secondary py-5 sm:w-16">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="text-secondary-foreground transition-opacity hover:opacity-70"
        >
          <Menu className="size-6" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] flex bg-secondary text-secondary-foreground">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="absolute top-6 right-6 text-secondary-foreground/80 hover:text-white"
          >
            <X className="size-7" />
          </button>

          <nav className="m-auto w-full max-w-xl px-6">
            <ul className="space-y-5">
              {links.map((link, index) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline gap-4 text-2xl font-heading transition-opacity hover:opacity-70 sm:text-3xl"
                  >
                    <span className="font-mono text-sm text-secondary-foreground/40">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <Button
              render={<Link href="/rooms" onClick={() => setOpen(false)} />}
              size="lg"
              variant="outline"
              className="mt-10 border-white text-white hover:bg-white hover:text-secondary"
            >
              Book Now
            </Button>
          </nav>
        </div>
      )}
    </>
  );
}
