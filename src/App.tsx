import { useState, type FormEvent } from 'react'
import './App.css'
interface GitHubProfile {
  login: string
  name: string | null
  avatar_url: string
  bio: string | null
  html_url: string
  blog: string | null
  location: string | null
  followers: number
  following: number
  public_repos: number
  created_at: string
}
interface GitHubRepository {
  id: number
  name: string
  html_url: string
  description: string | null
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  fork: boolean
  archived: boolean
  updated_at: string
  license: {
    name: string
  } | null
}
interface PortfolioScore {
  score: number
  completedChecks: number
  totalChecks: number
}

function calculatePortfolioScore(
  profile: GitHubProfile,
  repositories: GitHubRepository[],
): PortfolioScore {
  let score = 0
  let completedChecks = 0

  const completeCheck = (condition: boolean, points: number) => {
    if (condition) {
      score += points
      completedChecks += 1
    }
  }

  completeCheck(Boolean(profile.bio), 15)
  completeCheck(Boolean(profile.blog), 10)
  completeCheck(Boolean(profile.location), 5)
  completeCheck(profile.public_repos >= 3, 10)

  const repositoriesWithDescriptions = repositories.filter(
    (repository) => Boolean(repository.description),
  ).length

  completeCheck(repositoriesWithDescriptions >= 3, 15)

  const repositoriesWithLicenses = repositories.filter(
    (repository) => Boolean(repository.license),
  ).length

  completeCheck(repositoriesWithLicenses >= 1, 10)

  const repositoriesWithLiveDemos = repositories.filter(
    (repository) => Boolean(repository.homepage),
  ).length

  completeCheck(repositoriesWithLiveDemos >= 1, 10)

  const languages = new Set(
    repositories
      .map((repository) => repository.language)
      .filter((language): language is string => Boolean(language)),
  )

  completeCheck(languages.size >= 2, 10)

  const ninetyDaysAgo = new Date()
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

  const hasRecentActivity = repositories.some(
    (repository) => new Date(repository.updated_at) >= ninetyDaysAgo,
  )

  completeCheck(hasRecentActivity, 10)

  const hasOriginalRepository = repositories.some(
    (repository) => !repository.fork,
  )

  completeCheck(hasOriginalRepository, 5)

  return {
    score,
    completedChecks,
    totalChecks: 10,
  }
}

function App() {
  const [username, setUsername] = useState('')
  const [profile, setProfile] = useState<GitHubProfile | null>(null)
  const [repositories, setRepositories] = useState<GitHubRepository[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  
  const portfolioScore =
  profile && repositories.length > 0
    ? calculatePortfolioScore(profile, repositories)
    : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanUsername = username.trim()

    if (!cleanUsername) {
      setError('Please enter a GitHub username.')
      return
    }

    setLoading(true)
    setError('')
    setProfile(null)
    setRepositories([])

    try {
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(cleanUsername)}`,
        {
          headers: {
            Accept: 'application/vnd.github+json',
          },
        },
      )

      if (response.status === 404) {
        throw new Error('GitHub user not found.')
      }

      if (response.status === 403) {
        throw new Error(
          'GitHub API limit reached. Please wait and try again later.',
        )
      }

      if (!response.ok) {
        throw new Error('Something went wrong while loading the profile.')
      }

      const data: GitHubProfile = await response.json()

      const repositoriesResponse = await fetch(
  `https://api.github.com/users/${encodeURIComponent(
    cleanUsername,
  )}/repos?sort=updated&direction=desc&per_page=10`,
  {
    headers: {
      Accept: 'application/vnd.github+json',
    },
  },
)

if (!repositoriesResponse.ok) {
  throw new Error('The profile loaded, but its repositories did not.')
}

const repositoriesData: GitHubRepository[] =
  await repositoriesResponse.json()

setProfile(data)
setRepositories(repositoriesData)
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError('Something went wrong.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app">
      <nav className="navbar">
        <a className="logo" href="/">
          Repo<span>Lens</span>
        </a>

        <a
          className="github-link"
          href="https://github.com/Nsralla-ND"
          target="_blank"
          rel="noreferrer"
        >
          My GitHub
        </a>
      </nav>

      <section className="hero">
        <div className="badge">GitHub Portfolio Analyzer</div>

        <h1>
          Make your GitHub profile
          <span> employer-ready.</span>
        </h1>

        <p className="hero-description">
          Enter a GitHub username to analyze the profile, review its
          repositories, and receive practical improvement suggestions.
        </p>

        <form className="search-form" onSubmit={handleSubmit}>
          <label htmlFor="username">GitHub username</label>

          <div className="search-box">
            <span className="username-symbol">@</span>

            <input
              id="username"
              type="text"
              placeholder="Nsralla-ND"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze profile'}
            </button>
          </div>
        </form>

        {error && <p className="error-message">{error}</p>}

        {profile && (
          <>
          <section className="profile-card">
            <img
              className="profile-avatar"
              src={profile.avatar_url}
              alt={`${profile.login}'s avatar`}
            />

            <div className="profile-information">
              <p className="profile-username">@{profile.login}</p>

              <h2>{profile.name || profile.login}</h2>

              <p className="profile-bio">
                {profile.bio || 'This user has not added a bio yet.'}
              </p>

              <div className="profile-details">
                {profile.location && <span>📍 {profile.location}</span>}

                <span>
                  Joined{' '}
                  {new Date(profile.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <div className="profile-statistics">
                <div>
                  <strong>{profile.public_repos}</strong>
                  <span>Repositories</span>
                </div>

                <div>
                  <strong>{profile.followers}</strong>
                  <span>Followers</span>
                </div>

                <div>
                  <strong>{profile.following}</strong>
                  <span>Following</span>
                </div>
              </div>

              <a
                className="view-profile-button"
                href={profile.html_url}
                target="_blank"
                rel="noreferrer"
              >
                View GitHub profile
              </a>
            </div>
          </section>
          {portfolioScore && (
  <section className="score-section">
    <div className="score-circle">
      <strong>{portfolioScore.score}</strong>
      <span>/ 100</span>
    </div>

    <div className="score-information">
      <p className="section-label">Portfolio completeness</p>

      <h2>Your GitHub portfolio score</h2>

      <p>
        Your profile passed {portfolioScore.completedChecks} of{' '}
        {portfolioScore.totalChecks} portfolio checks.
      </p>

      <div className="score-progress">
        <div
          className="score-progress-fill"
          style={{ width: `${portfolioScore.score}%` }}
        />
      </div>

      <small>
        This score measures profile completeness, not developer skill.
      </small>
    </div>
  </section>
)}


          <section className="repositories-section">
  <div className="repositories-heading">
    <div>
      <p className="section-label">Repository review</p>
      <h2>Recently updated repositories</h2>
    </div>

    <span>{repositories.length} repositories</span>
  </div>

  {repositories.length === 0 ? (
    <p className="empty-message">
      This user does not have any public repositories.
    </p>
  ) : (
    <div className="repositories-grid">
      {repositories.map((repository) => (
        <article className="repository-card" key={repository.id}>
          <div className="repository-card-header">
            <h3>{repository.name}</h3>

            {repository.archived && (
              <span className="archived-label">Archived</span>
            )}
          </div>

          <p className="repository-description">
            {repository.description || 'No description has been added.'}
          </p>

          <div className="repository-tags">
            <span>{repository.language || 'Unknown language'}</span>

            <span>
              {repository.license
                ? repository.license.name
                : 'No license'}
            </span>

            {repository.fork && <span>Fork</span>}
          </div>

          <div className="repository-details">
            <span>★ {repository.stargazers_count}</span>

            <span>Forks: {repository.forks_count}</span>

            <span>
              Updated{' '}
              {new Date(repository.updated_at).toLocaleDateString(
                'en-US',
                {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                },
              )}
            </span>
          </div>

          <div className="repository-links">
            <a
              href={repository.html_url}
              target="_blank"
              rel="noreferrer"
            >
              View repository
            </a>

            {repository.homepage && (
              <a
                href={repository.homepage}
                target="_blank"
                rel="noreferrer"
              >
                Live demo
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  )}
</section>
          
            </>
        )}
        

        {!profile && (
          <div className="features">
            <article>
              <span>01</span>
              <h2>Profile score</h2>
              <p>See how complete and professional your GitHub profile is.</p>
            </article>

            <article>
              <span>02</span>
              <h2>Repository review</h2>
              <p>
                Find missing descriptions, READMEs, licenses, and live demos.
              </p>
            </article>

            <article>
              <span>03</span>
              <h2>Clear recommendations</h2>
              <p>
                Receive practical steps for improving your developer portfolio.
              </p>
            </article>
          </div>
        )}
      </section>
    </main>
  )
}

export default App