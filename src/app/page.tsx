import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Logged in → go to assembler
  if (user) redirect('/admin/assembler')

  // Public → go to explorer
  redirect('/explore')
}
