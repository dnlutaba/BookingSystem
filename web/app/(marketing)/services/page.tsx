import { Hero } from "@/components/Hero";

const SERVICES = [
  {
    title: "Concierge",
    description: "Help planning your stay, booking local excursions, or arranging transport.",
  },
  {
    title: "Spa & Wellness",
    description: "Massage and treatment rooms, a sauna, and a quiet space to unwind.",
  },
  {
    title: "Pool & Fitness",
    description: "An indoor pool and a small but well-equipped gym, open daily.",
  },
  {
    title: "Room Service",
    description: "A simple in-room menu available through the day and into the evening.",
  },
  {
    title: "Laundry",
    description: "Same-day laundry and pressing for guests staying more than one night.",
  },
  {
    title: "Business Facilities",
    description: "A meeting room and reliable Wi-Fi throughout, for the trips that mix work and rest.",
  },
];

export default function ServicesPage() {
  return (
    <div>
      <Hero imageSrc="/images/gallery/lobby-lounge.jpg" title="Services" />

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className="rounded-lg border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <h3 className="font-heading text-xl text-secondary">{service.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{service.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
