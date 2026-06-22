import { notFound } from "next/navigation";
import { RoomModal } from "@/components/RoomModal";
import { getRoomById } from "@/lib/rooms";

export default async function RoomModalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const room = await getRoomById(Number(id));

  if (!room) notFound();

  return <RoomModal room={room} />;
}
