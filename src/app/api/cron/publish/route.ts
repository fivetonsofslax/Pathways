import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// Called by Vercel Cron — see vercel.json
// Checks for scheduled posts due in the next 5 minutes and publishes them.
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = await createClient()

  const { data: duePosts, error } = await supabase
    .from('v_scheduled_posts_due')
    .select('*')

  if (error) {
    console.error('Cron: failed to fetch scheduled posts', error)
    return NextResponse.json({ error: 'DB error' }, { status: 500 })
  }

  if (!duePosts || duePosts.length === 0) {
    return NextResponse.json({ published: 0 })
  }

  let published = 0
  let failed = 0

  for (const post of duePosts) {
    try {
      // TODO Phase 2: Call platform-specific publish function
      // await publishToMeta(post) 
      // await publishToInstagram(post)

      await supabase
        .from('social_posts')
        .update({
          status:       'published',
          published_at: new Date().toISOString(),
        })
        .eq('id', post.id)

      published++
    } catch (err) {
      console.error(`Cron: failed to publish post ${post.id}`, err)
      await supabase
        .from('social_posts')
        .update({ status: 'failed' })
        .eq('id', post.id)
      failed++
    }
  }

  return NextResponse.json({ published, failed })
}
