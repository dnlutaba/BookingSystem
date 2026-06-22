'use server'

import { createClient } from '@/lib/supabase/server'
import { contactSchema } from '@/lib/validation/contact'

export type ContactActionResult = {
  error?: string
  success?: boolean
}

export async function submitContactMessage(formData: FormData): Promise<ContactActionResult> {
  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone') || undefined,
    subject: formData.get('subject') || undefined,
    message: formData.get('message'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid input' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('contact_messages').insert(parsed.data)

  if (error) {
    return { error: 'Could not send your message. Please try again.' }
  }

  return { success: true }
}
