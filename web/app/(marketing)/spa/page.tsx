import { Hero } from "@/components/Hero";
import { FeatureRow } from "@/components/FeatureRow";
import { SectionHeading } from "@/components/SectionHeading";

const TREATMENTS = [
  {
    title: "Massage Therapy",
    description: "Swedish, deep tissue, and hot stone treatments in private treatment rooms.",
  },
  {
    title: "Sauna & Steam",
    description: "A quiet sauna and steam room, included for guests staying with us.",
  },
  {
    title: "Facials & Skincare",
    description: "Restorative facials suited to mountain air and long travel days.",
  },
  {
    title: "Fitness & Pool",
    description: "A small well-equipped gym and an indoor pool, open daily.",
  },
];

export default function SpaPage() {
  return (
    <div>
      <Hero
        imageSrc="/images/gallery/spa.jpg"
        title="Wellness + Spa"
        description="A quiet space to slow down, built into your stay."
      />

      <FeatureRow
        eyebrow="The Spa"
        title="Treatments Built Around Rest"
        description="Our spa is small by design — a handful of treatment rooms, a sauna, and a pool, kept quiet and unhurried. Appointments are available daily; ask at check-in or contact us ahead of your stay."
        image="/images/gallery/pool.jpg"
        imageAlt="Lodge pool"
        cta="Book a Treatment"
        ctaHref="/contact"
      />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading align="center" eyebrow="What's Available" title="Treatments & Facilities" />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {TREATMENTS.map((treatment) => (
            <div key={treatment.title} className="rounded-lg border border-border bg-card p-6">
              <h3 className="font-heading text-lg text-secondary">{treatment.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{treatment.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
