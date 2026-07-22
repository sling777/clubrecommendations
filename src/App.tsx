import {
  Bookmark,
  Check,
  Compass,
  LogIn,
  Search,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useEffect } from 'react'
import './App.css'
import { ClubCard } from './components/ClubCard'
import { fetchClubs } from './services/clubs'
import type { Club, CommitmentLevel, StudentProfile, ViewKey } from './types'
import { getRecommendations } from './utils/recommendations'

const interestOptions = [
  'engineering',
  'coding',
  'design',
  'service',
  'leadership',
  'culture',
  'writing',
  'business',
  'health',
  'music',
  'outdoors',
  'research',
]

const dayOptions = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

const goalOptions = [
  'make friends',
  'build projects',
  'competitions',
  'career prep',
  'community impact',
  'creative portfolio',
]

const defaultProfile: StudentProfile = {
  name: 'Maya Chen',
  email: 'maya.chen@student.edu',
  interests: ['coding', 'design', 'service'],
  availability: ['Tuesday', 'Thursday'],
  commitment: 'medium',
  preferredSize: 'medium',
  goals: ['build projects', 'make friends', 'community impact'],
}

function App() {
  const [signedIn, setSignedIn] = useState(false)
  const [activeView, setActiveView] = useState<ViewKey>('recommendations')
  const [profile, setProfile] = useState<StudentProfile>(defaultProfile)
  const [clubs, setClubs] = useState<Club[]>([])
  const [clubLoading, setClubLoading] = useState(true)
  const [clubsError, setClubsError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [savedClubIds, setSavedClubIds] = useState<string[]>(['robotics'])

  useEffect(() => {
    let ignore = false

    async function loadClubs() {
      try {
        setClubLoading(true)
        setClubsError(null)
        const loadedClubs = await fetchClubs()

        if (!ignore) {
          setClubs(loadedClubs)
        }
      } catch (error) {
        if (!ignore) {
          setClubsError(error instanceof Error ? error.message : 'Unable to load clubs.')
        }
      } finally {
        if (!ignore) {
          setClubLoading(false)
        }
      }
    }

    loadClubs()

    return () => {
      ignore = true
    }
  }, [])

  const recommendations = useMemo(
    () => getRecommendations(clubs, profile),
    [clubs, profile],
  )

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(clubs.map((club) => club.category)))],
    [clubs],
  )

  const searchedClubs = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase()

    return clubs.filter((club) => {
      const matchesCategory =
        categoryFilter === 'All' || club.category === categoryFilter
      const matchesSearch =
        normalized.length === 0 ||
        club.name.toLowerCase().includes(normalized) ||
        club.summary.toLowerCase().includes(normalized) ||
        club.tags.some((tag) => tag.toLowerCase().includes(normalized))

      return matchesCategory && matchesSearch
    })
  }, [categoryFilter, clubs, searchTerm])

  const savedClubs = useMemo(
    () => clubs.filter((club) => savedClubIds.includes(club.id)),
    [clubs, savedClubIds],
  )

  const topMatch = recommendations[0]

  function toggleSaved(clubId: string) {
    setSavedClubIds((current) =>
      current.includes(clubId)
        ? current.filter((id) => id !== clubId)
        : [...current, clubId],
    )
  }

  function toggleProfileArray(field: 'interests' | 'availability' | 'goals', value: string) {
    setProfile((current) => {
      const values = current[field]
      return {
        ...current,
        [field]: values.includes(value)
          ? values.filter((item) => item !== value)
          : [...values, value],
      }
    })
  }

  if (!signedIn) {
    return (
      <main className="auth-screen">
        <section className="auth-panel" aria-labelledby="signin-title">
          <div className="brand-mark">
            <Compass size={24} />
          </div>
          <div>
            <p className="eyebrow">ClubReco</p>
            <h1 id="signin-title">Find the clubs that fit your week.</h1>
            <p className="auth-copy">
              Students create a preference profile, then get ranked club matches
              with clear reasons for each recommendation.
            </p>
          </div>
          <div className="auth-form">
            <label>
              Student email
              <input value={profile.email} readOnly />
            </label>
            <label>
              Password
              <input value="student-demo" readOnly type="password" />
            </label>
            <button className="primary-action" type="button" onClick={() => setSignedIn(true)}>
              <LogIn size={18} />
              Sign in
            </button>
          </div>
        </section>
        <aside className="auth-preview" aria-label="Recommendation preview">
          <div className="preview-stat">
            <span>{topMatch?.score ?? 0}%</span>
            <p>Top match</p>
          </div>
          <h2>{topMatch?.club.name ?? 'Club recommendations'}</h2>
          <p>
            {clubLoading
              ? 'Loading clubs from Supabase.'
              : (topMatch?.reasons[0] ?? clubsError ?? 'Sign in to review your matches.')}
          </p>
          <div className="mini-tags">
            {(topMatch?.club.tags.slice(0, 3) ?? ['Supabase']).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </aside>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Compass size={22} />
          </div>
          <div>
            <strong>ClubReco</strong>
            <span>Student matches</span>
          </div>
        </div>

        <nav className="nav-list">
          <NavButton
            icon={<Sparkles size={18} />}
            label="Recommendations"
            view="recommendations"
            activeView={activeView}
            onSelect={setActiveView}
          />
          <NavButton
            icon={<Search size={18} />}
            label="Search"
            view="search"
            activeView={activeView}
            onSelect={setActiveView}
          />
          <NavButton
            icon={<UserRound size={18} />}
            label="Profile"
            view="profile"
            activeView={activeView}
            onSelect={setActiveView}
          />
          <NavButton
            icon={<Bookmark size={18} />}
            label="Saved"
            view="saved"
            activeView={activeView}
            onSelect={setActiveView}
          />
        </nav>

        <div className="student-strip">
          <div className="avatar">{profile.name.slice(0, 1)}</div>
          <div>
            <strong>{profile.name}</strong>
            <span>{profile.email}</span>
          </div>
        </div>
      </aside>

      <section className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Student workspace</p>
            <h1>{getViewTitle(activeView)}</h1>
          </div>
          <button className="ghost-action" type="button" onClick={() => setActiveView('profile')}>
            <Settings2 size={18} />
            Edit profile
          </button>
        </header>

        {clubLoading && (
          <div className="empty-state">
            <Sparkles size={28} />
            <h2>Loading clubs</h2>
            <p>Fetching your club data from Supabase.</p>
          </div>
        )}

        {!clubLoading && clubsError && (
          <div className="empty-state">
            <Settings2 size={28} />
            <h2>Could not load clubs</h2>
            <p>{clubsError}</p>
          </div>
        )}

        {!clubLoading && !clubsError && clubs.length === 0 && (
          <div className="empty-state">
            <Search size={28} />
            <h2>No clubs found</h2>
            <p>Your Supabase table returned no club records.</p>
          </div>
        )}

        {!clubLoading && !clubsError && clubs.length > 0 && (
          <>
        {activeView === 'recommendations' && (
          <section className="view-stack">
            <div className="summary-band">
              <div>
                <span className="summary-value">{recommendations[0]?.score ?? 0}%</span>
                <p>Best current match</p>
              </div>
              <div>
                <span className="summary-value">{profile.interests.length}</span>
                <p>Selected interests</p>
              </div>
              <div>
                <span className="summary-value">{savedClubIds.length}</span>
                <p>Saved clubs</p>
              </div>
            </div>

            <div className="card-grid">
              {recommendations.slice(0, 6).map((match) => (
                <ClubCard
                  key={match.club.id}
                  club={match.club}
                  score={match.score}
                  reasons={match.reasons}
                  saved={savedClubIds.includes(match.club.id)}
                  onToggleSaved={toggleSaved}
                />
              ))}
            </div>
          </section>
        )}

        {activeView === 'search' && (
          <section className="view-stack">
            <div className="search-tools">
              <label className="search-box">
                <Search size={18} />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search clubs, tags, or goals"
                />
              </label>
              <label className="select-box">
                <SlidersHorizontal size={18} />
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                >
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="card-grid">
              {searchedClubs.map((club) => {
                const match = recommendations.find((item) => item.club.id === club.id)
                return (
                  <ClubCard
                    key={club.id}
                    club={club}
                    score={match?.score}
                    reasons={match?.reasons}
                    saved={savedClubIds.includes(club.id)}
                    onToggleSaved={toggleSaved}
                  />
                )
              })}
            </div>
          </section>
        )}

        {activeView === 'profile' && (
          <section className="profile-layout">
            <PreferenceSection title="Interests">
              <ChipGroup
                options={interestOptions}
                selected={profile.interests}
                onToggle={(value) => toggleProfileArray('interests', value)}
              />
            </PreferenceSection>

            <PreferenceSection title="Availability">
              <ChipGroup
                options={dayOptions}
                selected={profile.availability}
                onToggle={(value) => toggleProfileArray('availability', value)}
              />
            </PreferenceSection>

            <PreferenceSection title="Goals">
              <ChipGroup
                options={goalOptions}
                selected={profile.goals}
                onToggle={(value) => toggleProfileArray('goals', value)}
              />
            </PreferenceSection>

            <PreferenceSection title="Commitment">
              <div className="segmented-control">
                {(['low', 'medium', 'high'] as CommitmentLevel[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={profile.commitment === level ? 'selected' : ''}
                    onClick={() => setProfile((current) => ({ ...current, commitment: level }))}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </PreferenceSection>

            <PreferenceSection title="Preferred Club Size">
              <div className="segmented-control">
                {(['small', 'medium', 'large'] as StudentProfile['preferredSize'][]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={profile.preferredSize === size ? 'selected' : ''}
                    onClick={() => setProfile((current) => ({ ...current, preferredSize: size }))}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </PreferenceSection>
          </section>
        )}

        {activeView === 'saved' && (
          <section className="view-stack">
            {savedClubs.length > 0 ? (
              <div className="card-grid">
                {savedClubs.map((club) => {
                  const match = recommendations.find((item) => item.club.id === club.id)
                  return (
                    <ClubCard
                      key={club.id}
                      club={club}
                      score={match?.score}
                      reasons={match?.reasons}
                      saved
                      onToggleSaved={toggleSaved}
                    />
                  )
                })}
              </div>
            ) : (
              <div className="empty-state">
                <Bookmark size={28} />
                <h2>No saved clubs yet</h2>
                <p>Save clubs from recommendations or search to compare them here.</p>
              </div>
            )}
          </section>
        )}
          </>
        )}
      </section>
    </main>
  )
}

type NavButtonProps = {
  icon: React.ReactNode
  label: string
  view: ViewKey
  activeView: ViewKey
  onSelect: (view: ViewKey) => void
}

function NavButton({ icon, label, view, activeView, onSelect }: NavButtonProps) {
  return (
    <button
      type="button"
      className={activeView === view ? 'nav-button active' : 'nav-button'}
      onClick={() => onSelect(view)}
    >
      {icon}
      {label}
    </button>
  )
}

type PreferenceSectionProps = {
  title: string
  children: React.ReactNode
}

function PreferenceSection({ title, children }: PreferenceSectionProps) {
  return (
    <section className="preference-section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

type ChipGroupProps = {
  options: string[]
  selected: string[]
  onToggle: (value: string) => void
}

function ChipGroup({ options, selected, onToggle }: ChipGroupProps) {
  return (
    <div className="chip-group">
      {options.map((option) => {
        const isSelected = selected.includes(option)
        return (
          <button
            key={option}
            type="button"
            className={isSelected ? 'choice-chip selected' : 'choice-chip'}
            onClick={() => onToggle(option)}
          >
            {isSelected && <Check size={14} />}
            {option}
          </button>
        )
      })}
    </div>
  )
}

function getViewTitle(view: ViewKey) {
  switch (view) {
    case 'search':
      return 'Search clubs'
    case 'profile':
      return 'Profile preferences'
    case 'saved':
      return 'Saved clubs'
    default:
      return 'Recommended clubs'
  }
}

export default App
