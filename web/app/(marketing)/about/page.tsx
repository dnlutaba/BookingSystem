import { Hero } from "@/components/Hero";
import { SectionHeading } from "@/components/SectionHeading";

const VALUES = [
  {
    title: "Genuine hospitality",
    description:
      "Every member of our team is here to make your stay easy, comfortable, and memorable — not to recite a script.",
  },
  {
    title: "Respect for the land",
    description:
      "We're guests in these mountains too. Our buildings and grounds are kept in step with the landscape around them.",
  },
  {
    title: "Quiet attention to detail",
    description:
      "The small things — a well-made bed, a properly poured coffee, a door that closes softly — are what we care about most.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <Hero imageSrc="/images/hero/about.jpg" title="About Mountain Lodge" />

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-lg leading-relaxed text-muted-foreground">
          Mountain Lodge is a small retreat built around a simple idea: a
          good trip needs fewer distractions, not more amenities. We keep our
          rooms comfortable, our grounds quiet, and our table generous, so
          guests can spend their time on the things that actually matter to
          them — whether that's a long hike, a slow breakfast, or doing
          nothing at all.
        </p>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          We're a working lodge, not a museum piece — our focus stays on the
          everyday experience of staying here: clean, well-kept rooms, food
          worth talking about, and a team that pays attention.
        </p>
      </section>

      <section className="bg-muted py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading align="center" title="What matters to us" />
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {VALUES.map((value) => (
              <div key={value.title} className="rounded-xl bg-card p-6 shadow-sm">
                <h3 className="font-heading text-xl text-secondary">{value.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
