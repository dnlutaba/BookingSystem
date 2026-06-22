// Hand-written to match database/supabase_schema.sql until the project is linked
// and `supabase gen types typescript --linked` can regenerate this from the live schema.

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'checked_in'
  | 'checked_out'

export interface Database {
  public: {
    Tables: {
      rooms: {
        Row: {
          id: number
          room_type: string
          room_name: string
          description: string | null
          base_price: number
          capacity: number
          size_sqm: number | null
          image_url: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['rooms']['Row']>
        Update: Partial<Database['public']['Tables']['rooms']['Row']>
        Relationships: []
      }
      room_amenities: {
        Row: {
          id: number
          room_id: number
          amenity_name: string
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['room_amenities']['Row']>
        Update: Partial<Database['public']['Tables']['room_amenities']['Row']>
        Relationships: [
          {
            foreignKeyName: 'room_amenities_room_id_fkey'
            columns: ['room_id']
            referencedRelation: 'rooms'
            referencedColumns: ['id']
          },
        ]
      }
      seasonal_prices: {
        Row: {
          id: number
          room_id: number
          season_name: string
          start_date: string
          end_date: string
          price_multiplier: number
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['seasonal_prices']['Row']>
        Update: Partial<Database['public']['Tables']['seasonal_prices']['Row']>
        Relationships: [
          {
            foreignKeyName: 'seasonal_prices_room_id_fkey'
            columns: ['room_id']
            referencedRelation: 'rooms'
            referencedColumns: ['id']
          },
        ]
      }
      profiles: {
        Row: {
          id: string
          first_name: string
          last_name: string
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          first_name: string
          last_name: string
          phone?: string | null
        }
        Update: Partial<{
          first_name: string
          last_name: string
          phone: string | null
        }>
        Relationships: []
      }
      bookings: {
        Row: {
          id: number
          user_id: string | null
          room_id: number | null
          guest_name: string | null
          guest_email: string | null
          guest_phone: string | null
          check_in_date: string
          check_out_date: string
          total_price: number
          num_guests: number
          status: BookingStatus
          special_requests: string | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['bookings']['Row']>
        Update: Partial<Database['public']['Tables']['bookings']['Row']>
        Relationships: [
          {
            foreignKeyName: 'bookings_room_id_fkey'
            columns: ['room_id']
            referencedRelation: 'rooms'
            referencedColumns: ['id']
          },
        ]
      }
      contact_messages: {
        Row: {
          id: number
          name: string
          email: string
          phone: string | null
          subject: string | null
          message: string
          created_at: string
        }
        Insert: {
          name: string
          email: string
          phone?: string | null
          subject?: string | null
          message: string
        }
        Update: Partial<Database['public']['Tables']['contact_messages']['Row']>
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          id: number
          email: string
          created_at: string
        }
        Insert: {
          email: string
        }
        Update: Partial<{ email: string }>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      create_booking: {
        Args: {
          p_room_id: number
          p_check_in_date: string
          p_check_out_date: string
          p_num_guests: number
          p_guest_name?: string | null
          p_guest_email?: string | null
          p_guest_phone?: string | null
          p_special_requests?: string | null
        }
        Returns: Database['public']['Tables']['bookings']['Row']
      }
      record_auth_attempt: {
        Args: { p_action: 'login' | 'register'; p_ip: string; p_email: string }
        Returns: void
      }
      auth_rate_limit_exceeded: {
        Args: { p_action: 'login' | 'register'; p_ip: string; p_email: string }
        Returns: boolean
      }
      clear_auth_attempts: {
        Args: { p_action: 'login' | 'register'; p_ip: string; p_email: string }
        Returns: void
      }
    }
  }
}
