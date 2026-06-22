'use client'

import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { RoomDetailContent } from "@/components/RoomDetailContent";
import type { RoomDetail } from "@/lib/rooms";

export function RoomModal({ room }: { room: RoomDetail }) {
  const router = useRouter();

  return (
    <Dialog open onOpenChange={(open) => !open && router.back()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogTitle className="sr-only">{room.room_name}</DialogTitle>
        <RoomDetailContent room={room} />
      </DialogContent>
    </Dialog>
  );
}
