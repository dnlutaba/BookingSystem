import Image from "next/image";
import { Hero } from "@/components/Hero";
import { SectionHeading } from "@/components/SectionHeading";

const ACTIVITIES = [
  {
    title: "Hiking Trails",
    description:
      "Marked trails for every level, from an easy loop around the lake to a full-day ridge hike with panoramic views.",
    image: "/images/activities/hiking.jpg",
  },
  {
    title: "Mountain Biking",
    description:
      "Rental bikes and routes through forest and open meadow, for a relaxed ride or a proper climb.",
    image: "/images/activities/biking.jpg",
  },
  {
    title: "Autumn Walks",
    description:
      "Come fall, the surrounding hillsides turn — a favorite season for guided walks and slow afternoons outdoors.",
    image: "/images/activities/fall.jpg",
  },
  {
    title: "Winter Activities",
    description:
      "Snowshoeing, sledding, and fireside evenings once the season turns cold.",
    image: "/images/activities/winter.jpg",
  },
];

export default function ActivitiesPage() {
  return (
    <div>
      <Hero imageSrc="/images/activities/hiking.jpg" title="Activities" />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Discover The Highlands"
          title="There's always something to do"
          description="From easy lake loops to a proper winter snowshoe — or nothing at all, if that's what you're after."
        />

        <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2">
          {ACTIVITIES.map((activity) => (
            <div key={activity.title}>
              <div className="relative aspect-[5/4] overflow-hidden rounded-lg">
                <Image src={activity.image} alt={activity.title} fill className="object-cover" />
              </div>
              <h3 className="mt-4 font-heading text-xl text-secondary">{activity.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{activity.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
