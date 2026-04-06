// Auto-generated from PATHWAYS Supabase schema
// Regenerate with: npx supabase gen types typescript --project-id sucionkcggwtmmgaozky

export type AssetType =
  | 'video' | 'image' | 'gallery' | 'document'
  | 'audio' | 'link_card' | 'embed' | 'social_post' | 'text'

export type ProjectStatus = 'inbox' | 'assembling' | 'review' | 'published' | 'archived'
export type PathwayStatus = 'draft' | 'published' | 'archived'
export type Visibility    = 'public' | 'unlisted' | 'private' | 'archived'
export type CoverMode     = 'manual' | 'collage' | 'auto'
export type PostMode      = 'asset' | 'project'
export type PostStatus    = 'draft' | 'scheduled' | 'published' | 'failed'
export type InboxStatus   = 'pending' | 'assigned' | 'dismissed'
export type SuggestionStatus = 'pending' | 'accepted' | 'rejected' | 'regenerated'

export type Platform =
  | 'instagram' | 'facebook' | 'twitter'
  | 'linkedin'  | 'tiktok'   | 'youtube'
  | 'behance'   | 'artstation'

export type SourcePlatform =
  | 'behance' | 'artstation' | 'facebook' | 'instagram'
  | 'linkedin' | 'manual'   | 'email'    | 'url'

// ── CORE TABLES ──────────────────────────────────────────────

export interface Pathway {
  id:                 string
  slug:               string
  title:              string
  description:        string | null
  status:             PathwayStatus
  visibility:         Visibility
  share_token:        string
  cover_mode:         CoverMode
  cover_url:          string | null
  cover_override_url: string | null
  cover_generated_at: string | null
  theme:              Record<string, string>
  display_order:      number
  created_at:         string
  updated_at:         string
}

export interface Project {
  id:                   string
  pathway_id:           string | null
  slug:                 string
  title:                string
  description:          string | null
  project_date:         string           // ISO date: YYYY-MM-DD
  status:               ProjectStatus
  visibility:           Visibility
  share_token:          string
  tags:                 string[]
  cover_mode:           CoverMode
  cover_url:            string | null
  cover_override_url:   string | null
  cover_generated_at:   string | null
  dominant_color:       string | null
  health_score:         number | null
  source_platform:      SourcePlatform | null
  source_platform_id:   string | null
  source_platform_url:  string | null
  display_order:        number
  project_date_created: string
  updated_at:           string
}

export interface Asset {
  id:                  string
  project_id:          string | null
  slug:                string
  title:               string | null
  description:         string | null
  asset_type:          AssetType
  storage_url:         string | null
  source_url:          string | null
  thumbnail_url:       string | null
  mime_type:           string | null
  file_size_bytes:     number | null
  duration_seconds:    number | null
  width_px:            number | null
  height_px:           number | null
  tags:                string[]
  meta:                Record<string, unknown>
  dominant_color:      string | null
  include_in_cover:    boolean
  source_platform:     SourcePlatform | null
  source_platform_id:  string | null
  source_platform_url: string | null
  display_order:       number
  created_at:          string
}

export interface SocialAccount {
  id:               string
  platform:         Platform
  handle:           string
  platform_user_id: string
  platform_page_id: string | null
  access_token:     string | null
  refresh_token:    string | null
  token_expires_at: string | null
  last_synced_at:   string | null
  is_active:        boolean
  meta:             Record<string, unknown>
  created_at:       string
  updated_at:       string
}

export interface SocialPost {
  id:                string
  asset_id:          string
  project_id:        string
  account_id:        string
  platform:          Platform
  post_mode:         PostMode
  caption:           string | null
  hashtags:          string[]
  deep_links:        DeepLink[]
  platform_post_id:  string | null
  platform_post_url: string | null
  status:            PostStatus
  scheduled_at:      string | null
  published_at:      string | null
  reaction_count:    number
  comment_count:     number
  share_count:       number
  impression_count:  number
  reach_count:       number
  raw_metrics:       Record<string, unknown>
  metrics_updated_at: string | null
  ai_drafted:        boolean
  ai_prompt_used:    string | null
  created_at:        string
  updated_at:        string
}

export interface DeepLink {
  asset_id:   string
  asset_slug: string
  url:        string
  label:      string
  platform:   Platform
}

export interface LinkClick {
  id:               string
  social_post_id:   string
  asset_id:         string
  project_id:       string
  pathway_id:       string | null
  clicked_at:       string
  referrer_platform: string | null
  session_id:       string | null
  user_agent:       string | null
  country_code:     string | null
}

export interface InboxItem {
  id:                    string
  source_type:           string
  raw_url:               string | null
  raw_text:              string | null
  storage_url:           string | null
  file_name:             string | null
  mime_type:             string | null
  file_size_bytes:       number | null
  preview_data:          OGPreview
  suggested_project_id:  string | null
  suggested_pathway_id:  string | null
  suggested_tags:        string[]
  suggested_title:       string | null
  suggested_description: string | null
  suggested_date:        string | null
  source_platform:       SourcePlatform | null
  source_platform_id:    string | null
  source_platform_url:   string | null
  source_platform_date:  string | null
  status:                InboxStatus
  promoted_asset_id:     string | null
  captured_at:           string
}

export interface ThemeToken {
  id:          string
  pathway_id:  string | null
  token_name:  string
  token_value: string
  updated_at:  string
}

export interface AISuggestion {
  id:            string
  entity_type:   string
  entity_id:     string
  field_name:    string
  suggestion:    string
  status:        SuggestionStatus
  accepted_text: string | null
  model:         string
  created_at:    string
}

export interface Taxonomy {
  id:           string
  tag:          string
  use_count:    number
  ai_suggested: boolean
  created_at:   string
}

// ── META / HELPER TYPES ───────────────────────────────────────

export interface OGPreview {
  og_title?:       string
  og_description?: string
  og_image?:       string
  og_url?:         string
  og_site_name?:   string
  favicon?:        string
}

// ── VIEW TYPES ────────────────────────────────────────────────

export interface ProjectFull extends Project {
  pathway_title:   string | null
  pathway_slug:    string | null
  pathway_status:  PathwayStatus | null
  pathway_theme:   Record<string, string> | null
  asset_count:     number
  cover_asset_count: number
}

export interface AssetFull extends Asset {
  project_title:   string | null
  project_slug:    string | null
  pathway_id:      string | null
  social_post_count: number
  total_reactions:   number
  total_comments:    number
  total_shares:      number
  total_impressions: number
  total_link_clicks: number
}
