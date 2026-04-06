import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'
import type { AISuggestion } from '@/types/database'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

const MODEL = 'claude-opus-4-6'

// ── CONTEXT ABOUT YOU ────────────────────────────────────────
// Passed into every prompt so the AI always knows whose work it's curating.
const CREATOR_CONTEXT = `
You are assisting Christopher Dowding, a designer, art director, and illustrator
based in Wrexham, United Kingdom. His creative practice spans brand identity,
festival poster design, illustration, and art direction.
His platform is called PATHWAYS — a creative output processor and archive
of his work. Write in a direct, considered voice. No marketing language.
No hyperbole. Precise and intentional.
`.trim()

// ── FIELD GENERATORS ─────────────────────────────────────────

export async function suggestProjectTitle(context: {
  assets: Array<{ title: string | null; asset_type: string; description: string | null }>
  pathway_title: string | null
  tags: string[]
}): Promise<string> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 100,
    messages: [{
      role: 'user',
      content: `${CREATOR_CONTEXT}

Suggest a concise project title (3-6 words max) based on:
Pathway: ${context.pathway_title ?? 'Unassigned'}
Assets: ${context.assets.map(a => `${a.asset_type}: ${a.title ?? 'untitled'}`).join(', ')}
Tags: ${context.tags.join(', ')}

Return ONLY the title text. No quotes. No explanation.`,
    }],
  })

  return extractText(response)
}

export async function suggestProjectDescription(context: {
  title: string
  project_date: string
  pathway_title: string | null
  assets: Array<{ title: string | null; asset_type: string; description: string | null }>
  tags: string[]
}): Promise<string> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 300,
    messages: [{
      role: 'user',
      content: `${CREATOR_CONTEXT}

Write a project description (2-3 sentences) for:
Title: ${context.title}
Date: ${context.project_date}
Pathway: ${context.pathway_title ?? 'Unassigned'}
Assets: ${context.assets.map(a => `${a.asset_type}: ${a.title ?? ''} — ${a.description ?? ''}`).join('\n')}
Tags: ${context.tags.join(', ')}

Direct and considered. No marketing language. Return only the description.`,
    }],
  })

  return extractText(response)
}

export async function suggestPathway(context: {
  title: string
  description: string | null
  tags: string[]
  existing_pathways: Array<{ id: string; title: string; description: string | null }>
}): Promise<{ pathway_id: string | null; pathway_title: string; reasoning: string }> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 300,
    messages: [{
      role: 'user',
      content: `${CREATOR_CONTEXT}

Suggest which Pathway this project belongs to.

Project: ${context.title}
Description: ${context.description ?? 'none'}
Tags: ${context.tags.join(', ')}

Existing Pathways:
${context.existing_pathways.map(p => `- ID: ${p.id} | Title: ${p.title} | About: ${p.description ?? 'no description'}`).join('\n')}

Return JSON only:
{
  "pathway_id": "uuid of best match or null if none fit",
  "pathway_title": "title of suggested pathway",
  "reasoning": "one sentence explanation"
}`,
    }],
  })

  try {
    return JSON.parse(extractText(response))
  } catch {
    return { pathway_id: null, pathway_title: '', reasoning: '' }
  }
}

export async function suggestTags(context: {
  title: string | null
  description: string | null
  asset_type: string
  source_platform: string | null
  existing_taxonomy: string[]
}): Promise<string[]> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 200,
    messages: [{
      role: 'user',
      content: `${CREATOR_CONTEXT}

Generate 5-8 relevant tags for this content.
Title: ${context.title ?? 'none'}
Description: ${context.description ?? 'none'}
Type: ${context.asset_type}
Source: ${context.source_platform ?? 'manual'}

Prefer tags from this existing taxonomy when relevant:
${context.existing_taxonomy.slice(0, 50).join(', ')}

Return JSON array of strings only. Example: ["brand identity", "poster", "typography"]`,
    }],
  })

  try {
    const text = extractText(response)
    const clean = text.replace(/```json|```/g, '').trim()
    return JSON.parse(clean) as string[]
  } catch {
    return []
  }
}

export async function suggestAssetDescription(context: {
  title: string | null
  asset_type: string
  source_url: string | null
  og_description: string | null
  project_title: string | null
}): Promise<string> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 200,
    messages: [{
      role: 'user',
      content: `${CREATOR_CONTEXT}

Write a brief asset description (1-2 sentences) for:
Type: ${context.asset_type}
Title: ${context.title ?? 'untitled'}
Project: ${context.project_title ?? 'unknown'}
Source description: ${context.og_description ?? 'none'}

Return only the description text.`,
    }],
  })

  return extractText(response)
}

export async function suggestSocialCaption(context: {
  platform: string
  post_mode: 'asset' | 'project'
  project_title: string
  project_description: string | null
  asset_title: string | null
  asset_type: string
  tags: string[]
  project_url: string
  asset_urls: Array<{ label: string; url: string }>
}): Promise<{ caption: string; hashtags: string[] }> {
  const platformGuide: Record<string, string> = {
    instagram: 'Visual-led, evocative, 1-3 sentences, 10-15 hashtags',
    facebook:  'Fuller narrative, link-forward, 2-4 sentences, 3-5 hashtags',
    linkedin:  'Professional framing, achievement-oriented, 2-3 sentences, 5 hashtags',
    twitter:   'Punchy, under 280 chars including links, 2-3 hashtags',
  }

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 500,
    messages: [{
      role: 'user',
      content: `${CREATOR_CONTEXT}

Draft a social media post for ${context.platform.toUpperCase()}.
Style guide: ${platformGuide[context.platform] ?? '2-3 sentences'}
Mode: ${context.post_mode === 'project' ? 'Full project share' : 'Single asset share'}

Project: ${context.project_title}
Description: ${context.project_description ?? 'none'}
Asset: ${context.asset_title ?? 'n/a'} (${context.asset_type})
Tags: ${context.tags.join(', ')}
Project URL: ${context.project_url}
${context.asset_urls.length > 0 ? `Asset links:\n${context.asset_urls.map(a => `- ${a.label}: ${a.url}`).join('\n')}` : ''}

Return JSON only:
{
  "caption": "the post text without hashtags",
  "hashtags": ["array", "of", "hashtags", "without", "hash"]
}`,
    }],
  })

  try {
    const text = extractText(response)
    const clean = text.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch {
    return { caption: '', hashtags: [] }
  }
}

// ── PERSISTENCE ───────────────────────────────────────────────

export async function saveSuggestion(params: {
  entity_type: AISuggestion['entity_type']
  entity_id:   string
  field_name:  string
  suggestion:  string
}): Promise<string> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('ai_suggestions')
    .insert({ ...params, model: MODEL })
    .select('id')
    .single()

  return data?.id ?? ''
}

export async function acceptSuggestion(id: string, accepted_text: string) {
  const supabase = await createClient()
  await supabase
    .from('ai_suggestions')
    .update({ status: 'accepted', accepted_text })
    .eq('id', id)
}

export async function rejectSuggestion(id: string) {
  const supabase = await createClient()
  await supabase
    .from('ai_suggestions')
    .update({ status: 'rejected' })
    .eq('id', id)
}

// ── HELPERS ───────────────────────────────────────────────────

function extractText(response: Anthropic.Message): string {
  return response.content
    .filter(block => block.type === 'text')
    .map(block => (block as Anthropic.TextBlock).text)
    .join('')
    .trim()
}
