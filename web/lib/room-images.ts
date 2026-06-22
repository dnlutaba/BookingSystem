const ROOM_TYPE_IMAGES: Record<string, string> = {
  suite: '/images/rooms/presidential-suite.jpg',
  deluxe: '/images/rooms/mountain-view-deluxe.jpg',
  standard: '/images/rooms/comfort-room.jpg',
}

const FALLBACK_IMAGE = '/images/rooms/comfort-room.jpg'

export function getRoomImage(room: { room_type: string; image_url: string | null }): string {
  return room.image_url ?? ROOM_TYPE_IMAGES[room.room_type] ?? FALLBACK_IMAGE
}
