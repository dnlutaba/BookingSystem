import { RoomCard } from "@/components/RoomCard";
import { SectionHeading } from "@/components/SectionHeading";
import { RoomFilters } from "./RoomFilters";
import { getRooms, type RoomFilters as RoomFiltersType } from "@/lib/rooms";

type SearchParams = Promise<{
  type?: string;
  minPrice?: string;
  maxPrice?: string;
  capacity?: string;
  sort?: string;
}>;

export default async function RoomsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  const filters: RoomFiltersType = {
    type: params.type,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    capacity: params.capacity ? Number(params.capacity) : undefined,
    sort: params.sort as RoomFiltersType["sort"],
  };

  const rooms = await getRooms(filters);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Accommodations"
        title="Our Rooms"
        description="From cozy comfort rooms to the presidential suite — find the right fit for your stay."
      />

      <div className="mt-8">
        <RoomFilters />
      </div>

      {rooms.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">
          No rooms match those filters. Try widening your search.
        </p>
      ) : (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}
    </div>
  );
}
