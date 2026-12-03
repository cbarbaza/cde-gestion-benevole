import { createClient } from '@supabase/supabase-js'

// URL and publishable key come from .env.local (local base) or .env.production (deployed build).
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_KEY,
)
