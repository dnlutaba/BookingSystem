import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { getRoomImage } from "@/lib/room-images";
import type { RoomWithDetails } from "@/lib/rooms";

export function RoomCard({ room }: { room: RoomWithDetails }) {
  return (
    <div className="group">
      <Link href={`/rooms/${room.id}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-lg">
          <Image
            src={getRoomImage(room)}
            alt={room.room_name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          />
        </div>
      </Link>
      <div className="mt-4 space-y-2">
        <Link href={`/rooms/${room.id}`}>
          <h3 className="font-heading text-xl text-secondary">{room.room_name}</h3>
        </Link>
        <p className="line-clamp-2 text-sm text-muted-foreground">{room.description}</p>
        <p className="text-sm text-muted-foreground">
          Sleeps {room.capacity}
          {room.size_sqm ? ` · ${room.size_sqm} m²` : ""}
        </p>
        <div className="flex items-center justify-between pt-1">
          <span className="font-heading text-secondary">
            {formatPrice(room.base_price)}
            <span className="text-sm font-sans text-muted-foreground"> / night</span>
          </span>
          <Button render={<Link href={`/booking?room=${room.id}`} />} variant="outline" size="sm">
            Book
          </Button>
        </div>
      </div>
    </div>
  );
}
