import { Hero } from "@/components/Hero";
import { FeatureRow } from "@/components/FeatureRow";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function WeddingsPage() {
  return (
    <div>
      <Hero
        imageSrc="/images/gallery/garden.jpg"
        title="Weddings"
        description="From a quiet ceremony to a full weekend with your closest people."
      />

      <FeatureRow
        eyebrow="Ceremony & Reception"
        title="A Setting That Does the Work for You"
        description="Our garden and lodge spaces work for both an intimate ceremony and a larger celebration. We'll help you figure out what fits — every wedding here is planned around the couple, not a fixed package."
        image="/images/gallery/garden.jpg"
        imageAlt="Lodge garden"
        cta="Start Planning"
        ctaHref="/contact"
      />

      <FeatureRow
        eyebrow="Stay Together"
        title="Room for Your Whole Party"
        description="Block a set of rooms for the people staying with you, so the celebration doesn't have to end when the night does."
        image="/images/rooms/presidential-suite.jpg"
        imageAlt="Presidential Suite"
        cta="View Our Rooms"
        ctaHref="/rooms"
        reverse
      />

      <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h2 className="font-heading text-3xl text-secondary sm:text-4xl">
          Tell us about your day
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Every wedding is different — reach out and we&apos;ll talk through dates,
          space, and what you have in mind.
        </p>
        <Button render={<Link href="/contact" />} size="lg" className="mt-8">
          Get in Touch
        </Button>
      </section>
    </div>
  );
}
