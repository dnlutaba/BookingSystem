import { notFound } from "next/navigation";
import { RoomDetailContent } from "@/components/RoomDetailContent";
import { getRoomById } from "@/lib/rooms";

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const room = await getRoomById(Number(id));

  if (!room) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <RoomDetailContent room={room} />
    </div>
  );
}
