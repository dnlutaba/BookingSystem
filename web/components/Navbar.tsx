import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { UserMenu } from "@/components/UserMenu";
import { Sidebar } from "@/components/Sidebar";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/rooms", label: "Rooms" },
  { href: "/dining", label: "Dining" },
  { href: "/spa", label: "Wellness + Spa" },
  { href: "/activities", label: "Activities" },
  { href: "/offers", label: "Offers" },
  { href: "/meetings-events", label: "Meetings + Events" },
  { href: "/weddings", label: "Weddings" },
  { href: "/gallery", label: "Gallery" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Location + Contact" },
];

export async function Navbar() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <>
      <Sidebar links={NAV_LINKS} />
      <header className="sticky top-0 z-30 border-b border-border bg-muted">
        <div className="flex h-20 items-stretch divide-x divide-border">
          <Link
            href="/offers"
            className="hidden flex-1 items-center justify-center px-4 text-center text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase transition-colors hover:text-secondary md:flex"
          >
            Book Direct &amp; Save
          </Link>

          <Link
            href="/"
            className="flex flex-[1.4] items-center justify-center px-4 text-center"
          >
            <span>
              <span className="block text-xs tracking-[0.25em] text-muted-foreground uppercase">
                Mountain Lodge
              </span>
              <span className="block font-heading text-2xl tracking-tight text-secondary">
                Highlands
              </span>
            </span>
          </Link>

          <a
            href="tel:+260000000000"
            className="hidden flex-1 items-center justify-center px-4 text-center text-sm font-medium whitespace-nowrap text-foreground/80 hover:text-secondary lg:flex"
          >
            +260 000 000 000
          </a>

          <div className="flex flex-1 items-center justify-center gap-3 px-4">
            <Button render={<Link href="/rooms" />} className="hidden sm:inline-flex">
              Book Now
            </Button>
            <UserMenu user={data.user} />
          </div>
        </div>
      </header>
    </>
  );
}
