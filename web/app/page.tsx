import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FeatureRow } from "@/components/FeatureRow";
import { Hero } from "@/components/Hero";
import { PhotoGallery } from "@/components/PhotoGallery";
import { RoomCard } from "@/components/RoomCard";
import { SectionHeading } from "@/components/SectionHeading";
import { GALLERY_PHOTOS } from "@/lib/gallery";
import { getFeaturedRooms } from "@/lib/rooms";

const DINING_VENUES = [
  {
    title: "The Dining Hall",
    description: "Open for breakfast, lunch, and dinner. Seasonal menus built around local produce.",
    image: "/images/dining/dining-room.jpg",
  },
  {
    title: "The Lodge Bar",
    description: "A relaxed spot for a drink, with a short list of cocktails and regional wines.",
    image: "/images/dining/bar.jpg",
  },
  {
    title: "The Wine Cellar",
    description: "A curated cellar available for tastings and private dinners by request.",
    image: "/images/dining/wine-cellar.jpg",
  },
] as const;

const OFFER_TEASERS = [
  {
    title: "Off-Peak Season",
    description: "Travel outside our busiest weeks and the lower rate is already built in.",
  },
  {
    title: "Stay Longer",
    description: "Ask us about extended-stay rates for longer trips.",
  },
  {
    title: "A Quiet Escape",
    description: "Traveling for something special? Let us know when you book.",
  },
] as const;

const FEATURES = [
  {
    eyebrow: "The Setting",
    title: "Every Room Frames the Ridgeline",
    description:
      "Wake up to the mountains, not a parking lot. Each room is built around its view, from the Comfort Room to the Presidential Suite.",
    image: "/images/rooms/mountain-view-deluxe.jpg",
    imageAlt: "Mountain ridgeline view from a lodge window",
    cta: "View Our Rooms",
    ctaHref: "/rooms",
  },
  {
    eyebrow: "The Table",
    title: "A Table Worth Lingering At",
    description:
      "Seasonal, locally sourced dishes served in the main dining hall, a relaxed bar, and a curated wine cellar for the evenings you want to slow down.",
    image: "/images/dining/dining-room.jpg",
    imageAlt: "Mountain Lodge dining hall",
    cta: "Explore Dining",
    ctaHref: "/dining",
  },
  {
    eyebrow: "The Days",
    title: "Quiet, Considered Spaces",
    description:
      "A pool, a spa, and trails right outside the door — for the days you want to move, and the days you don't.",
    image: "/images/gallery/spa.jpg",
    imageAlt: "Lodge spa interior",
    cta: "See Activities",
    ctaHref: "/activities",
  },
] as const;

export default async function HomePage() {
  const featuredRooms = await getFeaturedRooms(3);

  return (
    <div>
      <Hero imageSrc="/images/hero/mountains.jpg" videoSrc="/videos/hero.mp4" full />

      <section>
        {FEATURES.map((feature, index) => (
          <FeatureRow key={feature.title} {...feature} reverse={index % 2 === 1} />
        ))}
      </section>

      <section className="bg-muted py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Featured Rooms"
              title="A few favorites, picked for the view and the quiet"
            />
            <Button render={<Link href="/rooms" />} variant="outline">
              View all rooms
            </Button>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featuredRooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Food + Drink"
            title="A coastal table, built for the mountains"
          />
          <div className="mt-14 grid gap-10 sm:grid-cols-3">
            {DINING_VENUES.map((venue) => (
              <div key={venue.title}>
                <div className="relative aspect-[3/2] overflow-hidden rounded-lg">
                  <Image src={venue.image} alt={venue.title} fill className="object-cover" />
                </div>
                <h3 className="mt-4 font-heading text-xl text-secondary">{venue.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{venue.description}</p>
                <Button render={<Link href="/dining" />} variant="link" className="mt-1 h-auto px-0">
                  Learn More
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="Offers" title="A few ways to get more out of your stay" />
            <Button render={<Link href="/offers" />} variant="outline">
              See all offers
            </Button>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-3">
            {OFFER_TEASERS.map((offer) => (
              <div key={offer.title} className="rounded-lg border border-border bg-card p-6">
                <h3 className="font-heading text-lg text-secondary">{offer.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{offer.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading align="center" eyebrow="From The Lodge" title="A look around" />
          <div className="mt-12">
            <PhotoGallery photos={GALLERY_PHOTOS.slice(0, 8)} />
          </div>
          <div className="mt-8 text-center">
            <Button render={<Link href="/gallery" />} variant="outline">
              View Full Gallery
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-28 text-center sm:px-6 lg:px-8">
        <SectionHeading align="center" title="Ready for a few days away?" />
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Check dates, pick a room, and we&apos;ll take care of the rest.
        </p>
        <Button render={<Link href="/rooms" />} size="lg" className="mt-8">
          Begin Your Escape
        </Button>
      </section>
    </div>
  );
}
