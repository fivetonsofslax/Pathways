'use client'

import { useState } from 'react'

interface AISuggestionPanelProps {
  suggestion:    string
  suggestionId?: string
  label?:        string
  onAccept:      (text: string) => void
  onReject:      () => void
  onRegenerate:  () => void
  isLoading?:    boolean
}

/**
 * The universal AI suggestion panel.
 * Appears alongside any AI-assisted field.
 * Three actions only: Use this · Regenerate · Dismiss
 */
export function AISuggestionPanel({
  suggestion,
  label = 'AI suggestion',
  onAccept,
  onReject,
  onRegenerate,
  isLoading = false,
}: AISuggestionPanelProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div className="ai-suggestion mt-2">
      {/* Label */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-1.5 h-1.5 rounded-full bg-signal" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-signal">
          {label}
        </span>
      </div>

      {/* Suggestion text */}
      <div className="font-body text-sm text-paper/80 leading-relaxed mb-3">
        {isLoading ? (
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-smoke animate-pulse">
              Generating...
            </span>
          </div>
        ) : (
          suggestion
        )}
      </div>

      {/* Actions */}
      {!isLoading && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => { onAccept(suggestion); setDismissed(true) }}
            className="px-3 py-1 bg-signal text-void font-mono text-[10px]
                       uppercase tracking-widest rounded-sm
                       hover:opacity-90 transition-opacity"
          >
            Use this
          </button>
          <button
            onClick={onRegenerate}
            className="px-3 py-1 border border-[#2A2A2A] text-smoke font-mono text-[10px]
                       uppercase tracking-widest rounded-sm
                       hover:border-smoke hover:text-paper transition-colors"
          >
            Regenerate
          </button>
          <button
            onClick={() => { onReject(); setDismissed(true) }}
            className="px-3 py-1 text-smoke/60 font-mono text-[10px]
                       uppercase tracking-widest
                       hover:text-smoke transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  )
}

// ── HOOK ───────────────────────────────────────────────────────────────

interface UseSuggestionOptions {
  action:      string
  entity_id:   string
  entity_type: string
  context:     Record<string, unknown>
}

export function useSuggestion(options: UseSuggestionOptions) {
  const [suggestion, setSuggestion]   = useState('')
  const [suggestionId, setSuggestionId] = useState('')
  const [isLoading, setIsLoading]     = useState(false)

  async function generate() {
    setIsLoading(true)
    try {
      const res = await fetch('/api/ai/suggest', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(options),
      })
      const data = await res.json()
      setSuggestion(data.suggestion ?? '')
      setSuggestionId(data.suggestion_id ?? '')
      return data
    } catch {
      console.error('Suggestion failed')
    } finally {
      setIsLoading(false)
    }
  }

  async function accept(text: string) {
    if (!suggestionId) return
    await fetch('/api/ai/suggest/accept', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ suggestion_id: suggestionId, accepted_text: text }),
    })
  }

  async function reject() {
    if (!suggestionId) return
    await fetch('/api/ai/suggest/reject', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ suggestion_id: suggestionId }),
    })
  }

  return { suggestion, suggestionId, isLoading, generate, accept, reject }
}
