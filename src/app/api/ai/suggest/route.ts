import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  suggestProjectTitle,
  suggestProjectDescription,
  suggestPathway,
  suggestTags,
  suggestAssetDescription,
  suggestSocialCaption,
  saveSuggestion,
} from '@/lib/ai/suggestions'
import { z } from 'zod'

const RequestSchema = z.object({
  action: z.enum([
    'project_title',
    'project_description',
    'suggest_pathway',
    'asset_tags',
    'asset_description',
    'social_caption',
  ]),
  entity_id:  z.string().uuid(),
  entity_type: z.enum(['project', 'asset', 'pathway', 'social_post', 'inbox_item']),
  context:    z.record(z.unknown()),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, entity_id, entity_type, context } = RequestSchema.parse(body)

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    let suggestion = ''
    let structuredResult: Record<string, unknown> | null = null

    switch (action) {
      case 'project_title': {
        suggestion = await suggestProjectTitle(context as Parameters<typeof suggestProjectTitle>[0])
        break
      }
      case 'project_description': {
        suggestion = await suggestProjectDescription(context as Parameters<typeof suggestProjectDescription>[0])
        break
      }
      case 'suggest_pathway': {
        const { data: pathways } = await supabase
          .from('pathways')
          .select('id, title, description')
          .eq('status', 'published')
        const result = await suggestPathway({
          ...(context as Parameters<typeof suggestPathway>[0]),
          existing_pathways: pathways ?? [],
        })
        structuredResult = result
        suggestion = result.pathway_title
        break
      }
      case 'asset_tags': {
        const { data: taxonomyRows } = await supabase
          .from('taxonomy')
          .select('tag')
          .order('use_count', { ascending: false })
          .limit(100)
        const tags = await suggestTags({
          ...(context as Parameters<typeof suggestTags>[0]),
          existing_taxonomy: taxonomyRows?.map(r => r.tag) ?? [],
        })
        structuredResult = { tags }
        suggestion = tags.join(', ')
        break
      }
      case 'asset_description': {
        suggestion = await suggestAssetDescription(context as Parameters<typeof suggestAssetDescription>[0])
        break
      }
      case 'social_caption': {
        const result = await suggestSocialCaption(context as Parameters<typeof suggestSocialCaption>[0])
        structuredResult = result
        suggestion = result.caption
        break
      }
    }

    // Persist the suggestion
    const suggestionId = await saveSuggestion({
      entity_type,
      entity_id,
      field_name:  action,
      suggestion,
    })

    return NextResponse.json({
      suggestion_id: suggestionId,
      suggestion,
      ...(structuredResult ?? {}),
    })
  } catch (err) {
    console.error('AI suggestion error:', err)
    return NextResponse.json({ error: 'Suggestion failed' }, { status: 500 })
  }
}
