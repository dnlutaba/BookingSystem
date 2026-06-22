'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const emailSchema = z.string().trim().email('Enter a valid email')

export type NewsletterActionResult = {
  error?: string
  success?: boolean
}

export async function subscribeToNewsletter(formData: FormData): Promise<NewsletterActionResult> {
  const parsed = emailSchema.safeParse(formData.get('email'))

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid email' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('newsletter_subscribers').insert({ email: parsed.data })

  if (error) {
    if (error.code === '23505') {
      return { success: true }
    }
    return { error: 'Could not sign you up. Please try again.' }
  }

  return { success: true }
}
