import { Reveal } from "@/components/Reveal";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  const isCentered = align === "center";

  return (
    <Reveal className={isCentered ? "text-center" : "text-left"}>
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 font-heading text-3xl text-secondary sm:text-4xl">{title}</h2>
      <div className={`accent-rule mt-4 ${isCentered ? "mx-auto" : ""}`} />
      {description && (
        <p className={`mt-4 text-muted-foreground ${isCentered ? "mx-auto max-w-2xl" : "max-w-2xl"}`}>
          {description}
        </p>
      )}
    </Reveal>
  );
}
