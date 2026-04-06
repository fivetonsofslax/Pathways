import type { OGPreview } from '@/types/database'

/**
 * Fetches a URL and extracts Open Graph metadata.
 * Used when a URL is pasted into the inbox or assembler.
 */
export async function scrapeOG(url: string): Promise<OGPreview> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'PathwaysBot/1.0 (link preview)' },
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) return { og_url: url }

    const html = await res.text()
    return parseOG(html, url)
  } catch {
    return { og_url: url }
  }
}

function parseOG(html: string, url: string): OGPreview {
  const meta = (property: string): string | undefined => {
    const match =
      html.match(new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`, 'i')) ??
      html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`, 'i')) ??
      html.match(new RegExp(`<meta[^>]+name=["']${property}["'][^>]+content=["']([^"']+)["']`, 'i'))
    return match?.[1]
  }

  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)

  return {
    og_title:       meta('og:title')       ?? titleMatch?.[1]?.trim(),
    og_description: meta('og:description') ?? meta('description'),
    og_image:       meta('og:image'),
    og_url:         meta('og:url')         ?? url,
    og_site_name:   meta('og:site_name'),
    favicon:        extractFavicon(html, url),
  }
}

function extractFavicon(html: string, url: string): string | undefined {
  const match = html.match(/<link[^>]+rel=["'](?:shortcut )?icon["'][^>]+href=["']([^"']+)["']/i)
  if (!match) return undefined
  const href = match[1]
  if (href.startsWith('http')) return href
  try {
    return new URL(href, url).toString()
  } catch {
    return undefined
  }
}

/**
 * Scrapes a Behance project page and returns structured project data.
 */
export async function scrapeBehanceProject(url: string): Promise<BehanceScrapeResult | null> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 PathwaysBot/1.0' },
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) return null

    const html = await res.text()

    // Extract JSON-LD structured data if available
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)
    let structuredData: Record<string, unknown> = {}
    if (jsonLdMatch) {
      try { structuredData = JSON.parse(jsonLdMatch[1]) } catch {}
    }

    const og = parseOG(html, url)

    // Extract all image URLs from the project
    const imageUrls: string[] = []
    const imgRegex = /https:\/\/mir-s3-cdn-cf\.behance\.net\/projects\/[^"'\s]+/g
    let match
    while ((match = imgRegex.exec(html)) !== null) {
      if (!imageUrls.includes(match[0])) imageUrls.push(match[0])
    }

    // Extract published date
    const dateMatch = html.match(/"publishedOn"\s*:\s*"([^"]+)"/) ??
                      html.match(/datetime="([^"]+)"/)
    const published_date = dateMatch?.[1] ?? null

    return {
      title:          og.og_title ?? (structuredData.name as string) ?? '',
      description:    og.og_description ?? '',
      cover_url:      og.og_image ?? imageUrls[0] ?? null,
      image_urls:     imageUrls.slice(0, 20),
      published_date,
      source_url:     url,
      source_platform: 'behance' as const,
    }
  } catch {
    return null
  }
}

/**
 * Fetches an ArtStation project via their JSON API.
 */
export async function fetchArtStationProject(url: string): Promise<ArtStationResult | null> {
  try {
    const jsonUrl = url.replace(/\/$/, '') + '.json'
    const res = await fetch(jsonUrl, {
      headers: { 'User-Agent': 'PathwaysBot/1.0' },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null

    const data = await res.json() as Record<string, unknown>

    return {
      title:           (data.title as string) ?? '',
      description:     stripHtml((data.description as string) ?? ''),
      cover_url:       (data.cover?.thumb_url as string) ?? null,
      image_urls:      ((data.assets as Array<{image_url: string}>) ?? []).map(a => a.image_url),
      published_date:  (data.created_at as string) ?? null,
      tags:            ((data.tags as string[]) ?? []),
      source_url:      url,
      source_platform: 'artstation' as const,
    }
  } catch {
    return null
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim()
}

// ── RESULT TYPES ──────────────────────────────────────────────

export interface BehanceScrapeResult {
  title:           string
  description:     string
  cover_url:       string | null
  image_urls:      string[]
  published_date:  string | null
  source_url:      string
  source_platform: 'behance'
}

export interface ArtStationResult {
  title:           string
  description:     string
  cover_url:       string | null
  image_urls:      string[]
  published_date:  string | null
  tags:            string[]
  source_url:      string
  source_platform: 'artstation'
}
