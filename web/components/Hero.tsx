import Image from "next/image";
import { HeroVideo } from "@/components/HeroVideo";

export function Hero({
  imageSrc,
  videoSrc,
  eyebrow,
  title,
  description,
  full = false,
  children,
}: {
  imageSrc: string;
  videoSrc?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  full?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section
      className={`relative flex items-center justify-center overflow-hidden ${
        full ? "min-h-[92vh]" : "h-[50vh]"
      }`}
    >
      {videoSrc ? (
        <HeroVideo src={videoSrc} poster={imageSrc} />
      ) : (
        <Image src={imageSrc} alt={title ?? "Mountain Lodge"} fill priority className="object-cover" />
      )}
      <div className="absolute inset-0 bg-black/50" />
      {(title || children) && (
        <div className="relative z-10 flex w-full flex-col items-center gap-8 px-4 text-center text-white">
          {title && (
            <div className="space-y-4">
              {eyebrow && (
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                  {eyebrow}
                </p>
              )}
              <h1 className={`font-heading tracking-tight ${full ? "text-6xl sm:text-7xl md:text-8xl" : "text-4xl sm:text-5xl"}`}>
                {title}
              </h1>
              {description && (
                <p className="mx-auto max-w-xl text-base text-white/90 sm:text-lg">{description}</p>
              )}
            </div>
          )}
          {children}
        </div>
      )}
    </section>
  );
}
