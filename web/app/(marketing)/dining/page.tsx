import Image from "next/image";
import { Hero } from "@/components/Hero";
import { SectionHeading } from "@/components/SectionHeading";

const VENUES = [
  {
    title: "The Dining Hall",
    description:
      "Our main restaurant, open for breakfast, lunch, and dinner. Seasonal menus built around local produce.",
    image: "/images/dining/dining-room.jpg",
  },
  {
    title: "The Lodge Bar",
    description:
      "A relaxed spot for a drink before or after dinner, with a short list of cocktails and regional wines.",
    image: "/images/dining/bar.jpg",
  },
  {
    title: "The Wine Cellar",
    description:
      "A curated cellar available for tastings and private dinners by request.",
    image: "/images/dining/wine-cellar.jpg",
  },
];

export default function DiningPage() {
  return (
    <div>
      <Hero
        imageSrc="/images/dining/chef.jpg"
        title="Dining"
        description="Seasonal, locally sourced, and meant to be lingered over."
      />

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-3">
          {VENUES.map((venue) => (
            <div key={venue.title} className="space-y-4">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                <Image src={venue.image} alt={venue.title} fill className="object-cover" />
              </div>
              <h3 className="font-heading text-xl text-secondary">{venue.title}</h3>
              <p className="text-sm text-muted-foreground">{venue.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-muted py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <SectionHeading align="center" title="A note from the kitchen" />
          <p className="mt-4 text-muted-foreground">
            We change our menus with the seasons and lean on growers and
            producers nearby whenever we can. Dietary requirements and
            allergies are always accommodated — just let your server know,
            or mention it when you book.
          </p>
        </div>
      </section>
    </div>
  );
}
