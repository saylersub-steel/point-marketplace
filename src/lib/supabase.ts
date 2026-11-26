
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase environment variables are missing')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

export async function testSupabaseConnection() {
  const { error } = await supabase
    .from('listings')
    .select('id')
    .limit(1)

  if (error) {
    console.error('Supabase connection error:', error.message)
    return false
  }

  console.log('POINT! connected to Supabase successfully!')
  return true
}
