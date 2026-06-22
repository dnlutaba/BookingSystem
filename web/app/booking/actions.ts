'use server'

import { createClient } from '@/lib/supabase/server'
import { bookingSchema } from '@/lib/validation/booking'

export type BookingActionResult = {
  error?: string
  bookingId?: number
}

export async function createBooking(formData: FormData): Promise<BookingActionResult> {
  const parsed = bookingSchema.safeParse({
    roomId: formData.get('roomId'),
    checkInDate: formData.get('checkInDate'),
    checkOutDate: formData.get('checkOutDate'),
    numGuests: formData.get('numGuests'),
    guestName: formData.get('guestName') || undefined,
    guestEmail: formData.get('guestEmail') || undefined,
    guestPhone: formData.get('guestPhone') || undefined,
    specialRequests: formData.get('specialRequests') || undefined,
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid booking details' }
  }

  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  const data = parsed.data

  if (!userData.user && (!data.guestName || !data.guestEmail)) {
    return { error: 'Guest bookings require a name and email' }
  }

  const { data: booking, error } = await supabase.rpc('create_booking', {
    p_room_id: data.roomId,
    p_check_in_date: data.checkInDate,
    p_check_out_date: data.checkOutDate,
    p_num_guests: data.numGuests,
    p_guest_name: data.guestName ?? null,
    p_guest_email: data.guestEmail ?? null,
    p_guest_phone: data.guestPhone ?? null,
    p_special_requests: data.specialRequests ?? null,
  })

  if (error) {
    return { error: error.message }
  }

  return { bookingId: booking.id }
}
