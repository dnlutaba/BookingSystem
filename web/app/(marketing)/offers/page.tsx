import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/SectionHeading";

const OFFERS = [
  {
    title: "Off-Peak Season",
    description:
      "Travel outside our busiest weeks and your room rate reflects it automatically — no code needed, the lower off-peak rate is already built into the price you see when you book.",
    image: "/images/hero/mountains-view.jpg",
  },
  {
    title: "Stay Longer",
    description:
      "Planning a longer trip? Ask us about extended-stay rates when you reach out — we're happy to work something out for a longer visit.",
    image: "/images/rooms/mountain-view-deluxe.jpg",
  },
  {
    title: "A Quiet Escape",
    description:
      "Traveling for a special occasion? Mention it when you book or get in touch, and we'll see what we can do to make the stay feel a little more like one.",
    image: "/images/rooms/presidential-suite.jpg",
  },
];

export default function OffersPage() {
  return (
    <div>
      <Hero imageSrc="/images/hero/mountains-view.jpg" title="Offers" />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Worth Knowing"
          title="A Few Ways to Get More Out of Your Stay"
        />
        <div className="mt-12 grid gap-10 sm:grid-cols-3">
          {OFFERS.map((offer) => (
            <div key={offer.title}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                <Image src={offer.image} alt={offer.title} fill className="object-cover" />
              </div>
              <h3 className="mt-4 font-heading text-xl text-secondary">{offer.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{offer.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Button render={<Link href="/rooms" />} size="lg">
            Check Rates &amp; Book
          </Button>
        </div>
      </div>
    </div>
  );
}
