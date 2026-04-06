import { createClient } from '@/lib/supabase/server'
import type { ThemeToken } from '@/types/database'

/**
 * Fetches global theme tokens from Supabase.
 * Returns a CSS string ready to inject into <style> on <html>.
 */
export async function getGlobalThemeCSS(): Promise<string> {
  const supabase = await createClient()

  const { data: tokens } = await supabase
    .from('theme_tokens')
    .select('token_name, token_value')
    .is('pathway_id', null)

  if (!tokens || tokens.length === 0) return ''
  return buildCSSVars(tokens as ThemeToken[], ':root')
}

/**
 * Fetches pathway-level theme token overrides.
 * Returns a CSS string scoped to [data-pathway="slug"].
 */
export async function getPathwayThemeCSS(pathwayId: string, slug: string): Promise<string> {
  const supabase = await createClient()

  const { data: tokens } = await supabase
    .from('theme_tokens')
    .select('token_name, token_value')
    .eq('pathway_id', pathwayId)

  if (!tokens || tokens.length === 0) return ''
  return buildCSSVars(tokens as ThemeToken[], `[data-pathway="${slug}"]`)
}

function buildCSSVars(tokens: Pick<ThemeToken, 'token_name' | 'token_value'>[], selector: string): string {
  const vars = tokens.map(t => `  ${t.token_name}: ${t.token_value};`).join('\n')
  return `${selector} {\n${vars}\n}`
}
