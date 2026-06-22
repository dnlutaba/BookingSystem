import Image from "next/image";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/BookingForm";
import { createClient } from "@/lib/supabase/server";
import { getRoomById } from "@/lib/rooms";
import { getRoomImage } from "@/lib/room-images";
import { formatPrice } from "@/lib/format";

type SearchParams = Promise<{
  room?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
}>;

export default async function BookingPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const roomId = Number(params.room);

  if (!roomId) notFound();

  const room = await getRoomById(roomId);
  if (!room) notFound();

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8">
      <div className="space-y-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
          <Image src={getRoomImage(room)} alt={room.room_name} fill className="object-cover" />
        </div>
        <h2 className="font-heading text-2xl text-secondary">{room.room_name}</h2>
        <p className="text-sm text-muted-foreground">{room.description}</p>
        <p className="font-heading text-lg text-secondary">
          {formatPrice(room.base_price)}
          <span className="text-sm font-sans text-muted-foreground"> / night</span>
        </p>
      </div>

      <div>
        <div className="accent-rule" />
        <h1 className="mt-4 font-heading text-3xl text-secondary">Complete Your Booking</h1>
        <p className="mt-2 text-muted-foreground">
          We&apos;ll confirm availability and lock in your price once you submit.
        </p>
        <div className="mt-8">
          <BookingForm
            roomId={room.id}
            user={data.user}
            defaultCheckIn={params.checkIn}
            defaultCheckOut={params.checkOut}
            defaultGuests={params.guests ? Number(params.guests) : undefined}
          />
        </div>
      </div>
    </div>
  );
}
