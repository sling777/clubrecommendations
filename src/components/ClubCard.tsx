import { Bookmark, CalendarDays, Mail, UsersRound } from 'lucide-react'
import type { Club } from '../types'

type ClubCardProps = {
  club: Club
  score?: number
  reasons?: string[]
  saved: boolean
  onToggleSaved: (clubId: string) => void
}

export function ClubCard({
  club,
  score,
  reasons = [],
  saved,
  onToggleSaved,
}: ClubCardProps) {
  return (
    <article className="club-card">
      <div className="club-card-top">
        <div>
          <span className="category-pill">{club.category}</span>
          <h2>{club.name}</h2>
        </div>
        {typeof score === 'number' && (
          <div className="score-ring" aria-label={`${score}% match`}>
            {score}%
          </div>
        )}
      </div>

      <p className="club-summary">{club.summary}</p>

      <div className="club-tags">
        {club.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>

      <div className="club-meta">
        <span>
          <CalendarDays size={16} />
          {club.meetingDays.join(', ')}
        </span>
        <span>
          <UsersRound size={16} />
          {club.size} / {club.commitment}
        </span>
        <span>
          <Mail size={16} />
          {club.contact}
        </span>
      </div>

      {reasons.length > 0 && (
        <ul className="reason-list">
          {reasons.slice(0, 3).map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      )}

      <button
        className={saved ? 'save-button saved' : 'save-button'}
        type="button"
        onClick={() => onToggleSaved(club.id)}
      >
        <Bookmark size={17} />
        {saved ? 'Saved' : 'Save'}
      </button>
    </article>
  )
}
