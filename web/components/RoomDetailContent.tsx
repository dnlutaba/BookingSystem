import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { getRoomImage } from "@/lib/room-images";
import type { RoomDetail } from "@/lib/rooms";

export function RoomDetailContent({ room }: { room: RoomDetail }) {
  return (
    <div className="space-y-6">
      <div className="relative aspect-[16/9] overflow-hidden rounded-lg">
        <Image
          src={getRoomImage(room)}
          alt={room.room_name}
          fill
          className="object-cover"
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
      </div>

      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {room.room_type}
        </p>
        <h2 className="mt-2 font-heading text-3xl text-secondary">{room.room_name}</h2>
        <p className="mt-2 text-muted-foreground">{room.description}</p>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span>Sleeps {room.capacity}</span>
        {room.size_sqm ? <span>{room.size_sqm} m²</span> : null}
        <span className="font-heading text-lg text-secondary">
          {formatPrice(room.base_price)} / night
        </span>
      </div>

      {room.amenities.length > 0 && (
        <div>
          <h3 className="font-heading text-lg text-secondary">Amenities</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {room.amenities.map((amenity) => (
              <Badge key={amenity} variant="outline">
                {amenity}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <Button render={<Link href={`/booking?room=${room.id}`} />} size="lg" className="w-full sm:w-auto">
        Book This Room
      </Button>
    </div>
  );
}
