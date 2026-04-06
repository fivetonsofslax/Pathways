import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function LoginPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect('/admin/assembler')

  return (
    <main className="surface-admin min-h-screen flex items-center justify-center">
      <div className="w-full max-w-sm">
        {/* Signal bar */}
        <div className="h-px w-16 bg-signal mb-8" />

        <h1 className="font-display text-3xl tracking-tight text-paper mb-1">
          PATHWAYS
        </h1>
        <p className="font-mono text-xs text-smoke uppercase tracking-widest mb-10">
          Christopher Dowding · Creative Archive
        </p>

        <div className="admin-card p-6">
          <p className="font-mono text-xs text-smoke uppercase tracking-widest mb-6">
            Sign in to continue
          </p>
          <form action="/api/auth/login" method="POST">
            <button
              type="submit"
              className="w-full py-3 bg-signal text-void font-mono text-xs
                         uppercase tracking-widest rounded-md
                         hover:opacity-90 transition-opacity"
            >
              Continue with Google
            </button>
          </form>
        </div>

        <p className="font-mono text-[10px] text-smoke/40 text-center mt-6">
          pathways.cwdowding.co.uk
        </p>
      </div>
    </main>
  )
}
