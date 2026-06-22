import { createClient } from '@/lib/supabase/server'

export type RoomWithDetails = {
  id: number
  room_type: string
  room_name: string
  description: string | null
  base_price: number
  capacity: number
  size_sqm: number | null
  image_url: string | null
  amenities: string[]
}

export type SeasonalPrice = {
  season_name: string
  start_date: string
  end_date: string
  price_multiplier: number
}

export type RoomDetail = RoomWithDetails & {
  seasonalPrices: SeasonalPrice[]
}

export type RoomFilters = {
  type?: string
  minPrice?: number
  maxPrice?: number
  capacity?: number
  sort?: 'price_asc' | 'price_desc' | 'capacity_asc' | 'capacity_desc' | 'name_asc' | 'name_desc'
}

const ROOM_SELECT =
  'id, room_type, room_name, description, base_price, capacity, size_sqm, image_url, room_amenities(amenity_name)'

function mapRoom(room: {
  id: number
  room_type: string
  room_name: string
  description: string | null
  base_price: number
  capacity: number
  size_sqm: number | null
  image_url: string | null
  room_amenities: { amenity_name: string }[] | null
}): RoomWithDetails {
  return {
    id: room.id,
    room_type: room.room_type,
    room_name: room.room_name,
    description: room.description,
    base_price: room.base_price,
    capacity: room.capacity,
    size_sqm: room.size_sqm,
    image_url: room.image_url,
    amenities: (room.room_amenities ?? []).map((a) => a.amenity_name),
  }
}

export async function getFeaturedRooms(limit = 3): Promise<RoomWithDetails[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('rooms')
    .select(ROOM_SELECT)
    .order('base_price', { ascending: false })
    .limit(limit)

  if (error || !data) return []
  return data.map(mapRoom)
}

export async function getRooms(filters: RoomFilters): Promise<RoomWithDetails[]> {
  const supabase = await createClient()
  let query = supabase.from('rooms').select(ROOM_SELECT)

  if (filters.type) query = query.eq('room_type', filters.type)
  if (filters.minPrice !== undefined) query = query.gte('base_price', filters.minPrice)
  if (filters.maxPrice !== undefined) query = query.lte('base_price', filters.maxPrice)
  if (filters.capacity !== undefined) query = query.gte('capacity', filters.capacity)

  switch (filters.sort) {
    case 'price_asc':
      query = query.order('base_price', { ascending: true })
      break
    case 'price_desc':
      query = query.order('base_price', { ascending: false })
      break
    case 'capacity_asc':
      query = query.order('capacity', { ascending: true })
      break
    case 'capacity_desc':
      query = query.order('capacity', { ascending: false })
      break
    case 'name_desc':
      query = query.order('room_name', { ascending: false })
      break
    default:
      query = query.order('room_name', { ascending: true })
  }

  const { data, error } = await query
  if (error || !data) return []
  return data.map(mapRoom)
}

export async function getRoomById(id: number): Promise<RoomDetail | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('rooms')
    .select(`${ROOM_SELECT}, seasonal_prices(season_name, start_date, end_date, price_multiplier)`)
    .eq('id', id)
    .maybeSingle()

  if (error || !data) return null

  return {
    ...mapRoom(data),
    seasonalPrices: (data.seasonal_prices ?? []) as SeasonalPrice[],
  }
}
