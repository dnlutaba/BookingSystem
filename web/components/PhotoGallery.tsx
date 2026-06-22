import Image from "next/image";

export type GalleryPhoto = {
  src: string;
  alt: string;
};

export function PhotoGallery({ photos }: { photos: GalleryPhoto[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {photos.map((photo) => (
        <div key={photo.src} className="relative aspect-square overflow-hidden rounded-lg">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            className="object-cover transition-transform duration-500 hover:scale-105"
            sizes="(min-width: 768px) 25vw, 50vw"
          />
        </div>
      ))}
    </div>
  );
}
