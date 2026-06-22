import { Hero } from "@/components/Hero";
import { SectionHeading } from "@/components/SectionHeading";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const AMENITIES = [
  { title: "Meeting Space", description: "A quiet room suited to a small team offsite or a day of planning." },
  { title: "Wi-Fi & AV", description: "Reliable Wi-Fi throughout, with screen and audio available on request." },
  { title: "Catering", description: "Meals from our kitchen, built around your schedule for the day." },
  { title: "Group Stays", description: "Rooms held together for your group, so everyone's under one roof." },
];

export default function MeetingsEventsPage() {
  return (
    <div>
      <Hero
        imageSrc="/images/gallery/lobby-lounge.jpg"
        title="Meetings + Events"
        description="A change of scenery for the trips that mix work and rest."
      />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="What We Offer"
          title="Built for Small Groups"
        />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {AMENITIES.map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-card p-6">
              <h3 className="font-heading text-lg text-secondary">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-muted-foreground">
            Tell us about your group and what you need — we&apos;ll work out the details together.
          </p>
          <Button render={<Link href="/contact" />} size="lg" className="mt-6">
            Plan Your Event
          </Button>
        </div>
      </div>
    </div>
  );
}
