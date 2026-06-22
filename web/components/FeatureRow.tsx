import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/Reveal";

export function FeatureRow({
  eyebrow,
  title,
  description,
  image,
  imageAlt,
  cta,
  ctaHref,
  reverse = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  cta: string;
  ctaHref: string;
  reverse?: boolean;
}) {
  return (
    <div className="grid items-center gap-0 sm:grid-cols-2">
      <div className={`relative aspect-[16/10] sm:aspect-[16/11] ${reverse ? "sm:order-2" : ""}`}>
        <Image src={image} alt={imageAlt} fill className="object-cover" />
      </div>
      <Reveal className={`px-6 py-12 sm:px-12 lg:px-16 ${reverse ? "sm:order-1" : ""}`}>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {eyebrow}
        </p>
        <h3 className="mt-3 font-heading text-3xl text-secondary sm:text-4xl">{title}</h3>
        <p className="mt-4 max-w-md text-muted-foreground">{description}</p>
        <Button render={<Link href={ctaHref} />} variant="outline" className="mt-6">
          {cta}
        </Button>
      </Reveal>
    </div>
  );
}
