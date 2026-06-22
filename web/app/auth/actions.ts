'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { loginSchema, registerSchema } from '@/lib/validation/auth'
import { getClientIp } from '@/lib/auth/rate-limit'

export type AuthActionResult = {
  error?: string
}

const RATE_LIMIT_MESSAGE = 'Too many attempts. Please wait 15 minutes and try again.'

export async function login(formData: FormData): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid input' }
  }

  const supabase = await createClient()
  const ip = await getClientIp()
  const { email } = parsed.data

  const { data: limited } = await supabase.rpc('auth_rate_limit_exceeded', {
    p_action: 'login',
    p_ip: ip,
    p_email: email,
  })

  if (limited) {
    console.warn(JSON.stringify({ event: 'auth.login.blocked', ip, email }))
    return { error: RATE_LIMIT_MESSAGE }
  }

  const { error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error) {
    await supabase.rpc('record_auth_attempt', { p_action: 'login', p_ip: ip, p_email: email })
    console.warn(JSON.stringify({ event: 'auth.login.failed', ip, email }))
    return { error: 'Incorrect email or password' }
  }

  await supabase.rpc('clear_auth_attempts', { p_action: 'login', p_ip: ip, p_email: email })

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function register(formData: FormData): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse({
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    email: formData.get('email'),
    phone: formData.get('phone') || undefined,
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid input' }
  }

  const supabase = await createClient()
  const ip = await getClientIp()
  const { data } = parsed

  const { data: limited } = await supabase.rpc('auth_rate_limit_exceeded', {
    p_action: 'register',
    p_ip: ip,
    p_email: data.email,
  })

  if (limited) {
    console.warn(JSON.stringify({ event: 'auth.register.blocked', ip, email: data.email }))
    return { error: RATE_LIMIT_MESSAGE }
  }

  await supabase.rpc('record_auth_attempt', { p_action: 'register', p_ip: ip, p_email: data.email })

  const { error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        first_name: data.firstName,
        last_name: data.lastName,
        phone: data.phone ?? null,
      },
    },
  })

  // Treat "already registered" the same as a fresh signup (redirect to the
  // same success state) instead of revealing that the email is taken — an
  // error message here would let an attacker enumerate real accounts.
  if (error && !error.message.includes('already registered')) {
    console.warn(JSON.stringify({ event: 'auth.register.failed', ip, email: data.email, reason: error.message }))
    return { error: 'Could not create account. Please try again.' }
  }

  revalidatePath('/', 'layout')
  redirect('/login?registered=1')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/')
}
