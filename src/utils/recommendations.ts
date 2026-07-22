import type { Club, ClubMatch, CommitmentLevel, StudentProfile } from '../types'

const commitmentRank: Record<CommitmentLevel, number> = {
  low: 1,
  medium: 2,
  high: 3,
}

export function getRecommendations(clubs: Club[], profile: StudentProfile): ClubMatch[] {
  return clubs
    .map((club) => scoreClub(club, profile))
    .sort((a, b) => b.score - a.score || a.club.name.localeCompare(b.club.name))
}

function scoreClub(club: Club, profile: StudentProfile): ClubMatch {
  const tagOverlap = countOverlap(club.tags, profile.interests)
  const availabilityOverlap = countOverlap(club.meetingDays, profile.availability)
  const goalOverlap = countOverlap(club.goals, profile.goals)
  const commitmentDistance = Math.abs(
    commitmentRank[club.commitment] - commitmentRank[profile.commitment],
  )

  const interestScore = ratio(tagOverlap, Math.max(profile.interests.length, 1)) * 40
  const availabilityScore =
    ratio(availabilityOverlap, Math.max(club.meetingDays.length, 1)) * 20
  const commitmentScore = Math.max(0, 1 - commitmentDistance / 2) * 15
  const goalScore = ratio(goalOverlap, Math.max(profile.goals.length, 1)) * 15
  const sizeScore = club.size === profile.preferredSize ? 10 : 4

  const score = Math.round(
    interestScore + availabilityScore + commitmentScore + goalScore + sizeScore,
  )

  const reasons = [
    tagOverlap > 0 ? `Matches ${tagOverlap} interest${tagOverlap === 1 ? '' : 's'}` : '',
    availabilityOverlap > 0
      ? `Meets on ${club.meetingDays.filter((day) => profile.availability.includes(day)).join(', ')}`
      : '',
    commitmentDistance === 0 ? `${club.commitment} commitment fits your preference` : '',
    goalOverlap > 0 ? `Supports ${goalOverlap} selected goal${goalOverlap === 1 ? '' : 's'}` : '',
    club.size === profile.preferredSize ? `${club.size} club size match` : '',
  ].filter(Boolean)

  return {
    club,
    score: Math.min(score, 100),
    reasons:
      reasons.length > 0
        ? reasons
        : ['A possible discovery pick outside your current profile'],
  }
}

function countOverlap(left: string[], right: string[]) {
  const rightSet = new Set(right.map((item) => item.toLowerCase()))
  return left.filter((item) => rightSet.has(item.toLowerCase())).length
}

function ratio(value: number, total: number) {
  return total <= 0 ? 0 : Math.min(value / total, 1)
}
