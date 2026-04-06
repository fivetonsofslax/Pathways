import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { scrapeOG, scrapeBehanceProject, fetchArtStationProject } from '@/lib/ingest/scraper'
import { suggestTags, suggestProjectTitle, saveSuggestion } from '@/lib/ai/suggestions'
import { z } from 'zod'

const IngestSchema = z.object({
  url: z.string().url(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { url } = IngestSchema.parse(body)

    const supabase = await createClient()

    // Detect platform from URL
    const platform = detectPlatform(url)

    let preview_data = {}
    let source_platform_date: string | null = null
    let suggestedTitle = ''
    let imageUrls: string[] = []

    // Platform-specific scraping
    if (platform === 'behance') {
      const result = await scrapeBehanceProject(url)
      if (result) {
        preview_data = {
          og_title:       result.title,
          og_description: result.description,
          og_image:       result.cover_url,
          og_url:         url,
        }
        suggestedTitle = result.title
        imageUrls = result.image_urls
        source_platform_date = result.published_date
      }
    } else if (platform === 'artstation') {
      const result = await fetchArtStationProject(url)
      if (result) {
        preview_data = {
          og_title:       result.title,
          og_description: result.description,
          og_image:       result.cover_url,
          og_url:         url,
        }
        suggestedTitle = result.title
        imageUrls = result.image_urls
        source_platform_date = result.published_date
      }
    } else {
      // Generic OG scrape
      const og = await scrapeOG(url)
      preview_data = og
      suggestedTitle = og.og_title ?? ''
    }

    // Get existing taxonomy for smarter tag suggestions
    const { data: taxonomyRows } = await supabase
      .from('taxonomy')
      .select('tag')
      .order('use_count', { ascending: false })
      .limit(100)

    const existingTags = taxonomyRows?.map(r => r.tag) ?? []

    // AI tag suggestions
    const suggestedTags = await suggestTags({
      title:           suggestedTitle,
      description:     (preview_data as Record<string, string>).og_description ?? null,
      asset_type:      'image',
      source_platform: platform,
      existing_taxonomy: existingTags,
    })

    // Create inbox item
    const { data: inboxItem, error } = await supabase
      .from('inbox_items')
      .insert({
        source_type:          'url_paste',
        raw_url:              url,
        preview_data,
        suggested_tags:       suggestedTags,
        suggested_title:      suggestedTitle,
        source_platform:      platform,
        source_platform_url:  url,
        source_platform_date: source_platform_date,
        status:               'pending',
      })
      .select()
      .single()

    if (error) throw error

    // Save AI suggestion record
    if (suggestedTitle) {
      await saveSuggestion({
        entity_type: 'inbox_item',
        entity_id:   inboxItem.id,
        field_name:  'title',
        suggestion:  suggestedTitle,
      })
    }

    return NextResponse.json({
      success: true,
      inbox_item: inboxItem,
      suggested_tags: suggestedTags,
      image_count: imageUrls.length,
    })
  } catch (err) {
    console.error('Ingest error:', err)
    return NextResponse.json(
      { error: 'Failed to ingest URL' },
      { status: 500 }
    )
  }
}

function detectPlatform(url: string): string {
  if (url.includes('behance.net'))    return 'behance'
  if (url.includes('artstation.com')) return 'artstation'
  if (url.includes('instagram.com'))  return 'instagram'
  if (url.includes('facebook.com'))   return 'facebook'
  if (url.includes('linkedin.com'))   return 'linkedin'
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube'
  return 'url'
}
