import { clubsTable, supabase } from '../lib/supabase'
import type { Club, ClubSize, CommitmentLevel } from '../types'

type ClubRow = Record<string, unknown>

const commitmentLevels: CommitmentLevel[] = ['low', 'medium', 'high']
const clubSizes: ClubSize[] = ['small', 'medium', 'large']

export async function fetchClubs(): Promise<Club[]> {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.',
    )
  }

  const { data, error } = await supabase.from(clubsTable).select('*')

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? [])
    .map((row) => normalizeClub(row as ClubRow))
    .filter((club): club is Club => club !== null)
    .sort((left, right) => left.name.localeCompare(right.name))
}

function normalizeClub(row: ClubRow): Club | null {
  const name = readString(row, ['name', 'club_name', 'title'])

  if (!name) {
    return null
  }

  return {
    id: readString(row, ['id', 'club_id', 'slug']) ?? slugify(name),
    name,
    category: readString(row, ['category', 'type']) ?? 'General',
    summary:
      readString(row, ['summary', 'description', 'about', 'overview']) ??
      'No description provided.',
    tags: readStringList(row, ['tags', 'interests', 'keywords']),
    meetingDays: readStringList(row, [
      'meeting_days',
      'meetingDays',
      'days',
      'availability',
    ]),
    commitment: readEnum(row, ['commitment', 'commitment_level'], commitmentLevels, 'medium'),
    size: readEnum(row, ['size', 'club_size'], clubSizes, 'medium'),
    goals: readStringList(row, ['goals', 'outcomes', 'benefits']),
    contact:
      readString(row, ['contact', 'contact_email', 'email', 'website']) ??
      'Contact unavailable',
  }
}

function readString(row: ClubRow, keys: string[]) {
  for (const key of keys) {
    const value = row[key]

    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim()
    }

    if (typeof value === 'number') {
      return String(value)
    }
  }

  return null
}

function readStringList(row: ClubRow, keys: string[]) {
  for (const key of keys) {
    const value = row[key]

    if (Array.isArray(value)) {
      return value
        .map((item) => String(item).trim())
        .filter((item) => item.length > 0)
    }

    if (typeof value === 'string' && value.trim().length > 0) {
      return value
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    }
  }

  return []
}

function readEnum<T extends string>(
  row: ClubRow,
  keys: string[],
  options: readonly T[],
  fallback: T,
) {
  const value = readString(row, keys)?.toLowerCase()

  return options.find((option) => option === value) ?? fallback
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
