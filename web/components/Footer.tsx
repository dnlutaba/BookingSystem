import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";

const EXPLORE_LINKS = [
  { href: "/rooms", label: "Rooms" },
  { href: "/dining", label: "Dining" },
  { href: "/activities", label: "Activities" },
  { href: "/gallery", label: "Gallery" },
];

const MORE_LINKS = [
  { href: "/spa", label: "Wellness + Spa" },
  { href: "/weddings", label: "Weddings" },
  { href: "/meetings-events", label: "Meetings + Events" },
  { href: "/offers", label: "Offers" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
];

export function Footer() {
  return (
    <footer id="newsletter" className="border-t border-border bg-secondary text-secondary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-secondary-foreground/50">
          Sign Up For Our Special Offers
        </p>
        <div className="mt-4 flex justify-center">
          <NewsletterForm />
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 border-t border-white/10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <p className="font-heading text-2xl">Mountain Lodge</p>
          <div className="mt-4 h-px w-10 bg-white/20" />
          <p className="mt-4 max-w-xs text-sm text-secondary-foreground/70">
            A quiet retreat in the mountains, built for rest, adventure, and
            good food shared at a long table.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-secondary-foreground/50">
            Explore
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {EXPLORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-secondary-foreground/80 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-secondary-foreground/50">
            More
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {MORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-secondary-foreground/80 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-secondary-foreground/50">
            Contact
          </p>
          <ul className="mt-4 space-y-2 text-sm text-secondary-foreground/80">
            <li>reservations@mountainlodge.example</li>
            <li>+260 000 000 000</li>
            <li>Mountain Pass Road, Highlands</li>
            <li>
              <Link href="/contact" className="text-secondary-foreground/80 hover:text-white">
                Contact Form
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-6 text-center text-xs text-secondary-foreground/50 sm:px-6 lg:px-8">
        © {new Date().getFullYear()} Mountain Lodge. All rights reserved.
      </div>
    </footer>
  );
}
