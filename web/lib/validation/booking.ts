import { z } from 'zod'

export const bookingSchema = z
  .object({
    roomId: z.coerce.number().int().positive(),
    checkInDate: z.string().min(1, 'Check-in date is required'),
    checkOutDate: z.string().min(1, 'Check-out date is required'),
    numGuests: z.coerce.number().int().min(1, 'At least 1 guest is required'),
    guestName: z.string().trim().optional(),
    guestEmail: z.string().trim().email('Enter a valid email').optional().or(z.literal('')),
    guestPhone: z.string().trim().optional(),
    specialRequests: z.string().trim().max(1000).optional(),
  })
  .refine((data) => new Date(data.checkOutDate) > new Date(data.checkInDate), {
    message: 'Check-out date must be after check-in date',
    path: ['checkOutDate'],
  })

export type BookingInput = z.input<typeof bookingSchema>
export type BookingOutput = z.output<typeof bookingSchema>
