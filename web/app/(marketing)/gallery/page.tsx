import { Hero } from "@/components/Hero";
import { PhotoGallery } from "@/components/PhotoGallery";
import { SectionHeading } from "@/components/SectionHeading";
import { GALLERY_PHOTOS } from "@/lib/gallery";

export default function GalleryPage() {
  return (
    <div>
      <Hero imageSrc="/images/gallery/lobby-lounge.jpg" title="Gallery" />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="A Look Inside"
          title="Mountain Lodge, in Pictures"
        />
        <div className="mt-12">
          <PhotoGallery photos={GALLERY_PHOTOS} />
        </div>
      </div>
    </div>
  );
}
