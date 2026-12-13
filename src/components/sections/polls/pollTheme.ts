import { PollType } from '@/types/polls'

/**
 * Accent per poll type. `bright` sits on the dark page, `deep` sits on the paper block, and
 * each carries the text colour that stays legible on it.
 */
export const POLL_THEME: Record<
  PollType,
  { label: string; bright: string; onBright: string; deep: string; onDeep: string }
> = {
  event:     { label: 'Event',     bright: '#9D4EDD', onBright: '#FFFFFF', deep: '#7B2FBE', onDeep: '#FFFFFF' },
  general:   { label: 'General',   bright: '#4FC3F7', onBright: '#08060C', deep: '#0B6FA8', onDeep: '#FFFFFF' },
  animation: { label: 'Animation', bright: '#E040FB', onBright: '#08060C', deep: '#9C1AB0', onDeep: '#FFFFFF' },
}
