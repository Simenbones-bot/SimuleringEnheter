import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export let supabase = null
try {
  if (url && key) supabase = createClient(url, key)
} catch {
  // Ugyldig URL/nøkkel: la supabase være null så appen faller tilbake til localStorage
}
