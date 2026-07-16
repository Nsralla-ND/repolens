import { useState, type FormEvent } from 'react'
import './App.css'
export interface GitHubProfile {
  has_profile_readme?: boolean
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
export interface GitHubRepository {
  has_readme?: boolean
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
interface Recommendation {
  title: string
  description: string
  completed: boolean
  points: number
}

export function calculatePortfolioScore(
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

  const repositoriesWithDescriptions = repositories.filter(
    (repository) => Boolean(repository.description),
  ).length

  const repositoriesWithReadmes = repositories.filter(
    (repository) => repository.has_readme,
  ).length

  const repositoriesWithLicenses = repositories.filter(
    (repository) => Boolean(repository.license),
  ).length

  const repositoriesWithLiveDemos = repositories.filter(
    (repository) => Boolean(repository.homepage),
  ).length

  const languages = new Set(
    repositories
      .map((repository) => repository.language)
      .filter((language): language is string => Boolean(language)),
  )

  const ninetyDaysAgo = new Date()
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

  const hasRecentActivity = repositories.some(
    (repository) => new Date(repository.updated_at) >= ninetyDaysAgo,
  )

  const hasOriginalRepository = repositories.some(
    (repository) => !repository.fork,
  )

  completeCheck(Boolean(profile.bio), 10)
completeCheck(Boolean(profile.blog), 5)
completeCheck(Boolean(profile.location), 5)
completeCheck(Boolean(profile.has_profile_readme), 10)
completeCheck(profile.public_repos >= 3, 5)
completeCheck(repositoriesWithDescriptions >= 3, 10)
completeCheck(repositoriesWithReadmes >= 3, 15)
completeCheck(repositoriesWithLicenses >= 1, 10)
completeCheck(repositoriesWithLiveDemos >= 1, 10)
completeCheck(languages.size >= 2, 10)
completeCheck(hasRecentActivity, 5)
completeCheck(hasOriginalRepository, 5)

  return {
    score,
    completedChecks,
    totalChecks: 12,
  }
}
export function calculateRepositoryScore(repository: GitHubRepository): number {
  let score = 0

  if (repository.description) {
    score += 20
  }

  if (repository.has_readme) {
    score += 25
  }

  if (repository.license) {
    score += 15
  }

  if (repository.homepage) {
    score += 15
  }

  if (repository.language) {
    score += 10
  }

  if (!repository.fork) {
    score += 10
  }

  const ninetyDaysAgo = new Date()
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

  if (new Date(repository.updated_at) >= ninetyDaysAgo) {
    score += 5
  }

  return score
}
export function generateRecommendations(
  profile: GitHubProfile,
  repositories: GitHubRepository[],
): Recommendation[] {
  const repositoriesWithDescriptions = repositories.filter(
    (repository) => Boolean(repository.description),
  ).length
  const repositoriesWithReadmes = repositories.filter(
  (repository) => repository.has_readme,
).length

  const repositoriesWithLicenses = repositories.filter(
    (repository) => Boolean(repository.license),
  ).length

  const repositoriesWithLiveDemos = repositories.filter(
    (repository) => Boolean(repository.homepage),
  ).length

  const languages = new Set(
    repositories
      .map((repository) => repository.language)
      .filter((language): language is string => Boolean(language)),
  )

  const ninetyDaysAgo = new Date()
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

  const hasRecentActivity = repositories.some(
    (repository) => new Date(repository.updated_at) >= ninetyDaysAgo,
  )

  return [
    {
      title: 'Add a profile bio',
      description:
        'Explain what you study, what you build, and which technologies you use.',
      completed: Boolean(profile.bio),
      points: 10,
    },
    {
      title: 'Add a portfolio or LinkedIn link',
      description:
        'Add a website or LinkedIn profile to the website field on GitHub.',
      completed: Boolean(profile.blog),
      points: 5,
    },
    {
      title: 'Add your location',
      description:
        'A general location helps recruiters understand where you are based.',
      completed: Boolean(profile.location),
      points: 5,
    },
    {
  title: 'Create a GitHub profile README',
  description:
    'Create a public repository with the exact same name as your GitHub username.',
  completed: Boolean(profile.has_profile_readme),
  points: 10,
},
    {
      title: 'Create at least three public repositories',
      description:
        'Show multiple examples of your work instead of relying on one project.',
      completed: profile.public_repos >= 3,
      points: 5,
    },
    {
  title: 'Add READMEs to at least three repositories',
  description:
    'Explain what each project does, how to install it, and how to use it.',
  completed: repositoriesWithReadmes >= 3,
  points: 15,
},
    {
      title: 'Add descriptions to at least three repositories',
      description:
        'Repository descriptions should explain the project in one clear sentence.',
      completed: repositoriesWithDescriptions >= 3,
      points: 15,
    },
    {
      title: 'Add a license',
      description:
        'Add a license to at least one original project.',
      completed: repositoriesWithLicenses >= 1,
      points: 10,
    },
    {
      title: 'Deploy at least one project',
      description:
        'Add a live demo link so employers can test your work immediately.',
      completed: repositoriesWithLiveDemos >= 1,
      points: 10,
    },
    {
      title: 'Show more than one programming language',
      description:
        'Use at least two languages across your public projects.',
      completed: languages.size >= 2,
      points: 10,
    },
    {
      title: 'Keep your profile active',
      description:
        'Update or publish a repository within the last 90 days.',
      completed: hasRecentActivity,
      points: 5,
    },
    {
      title: 'Build an original project',
      description:
        'Your profile should contain at least one repository that is not a fork.',
      completed: repositories.some((repository) => !repository.fork),
      points: 5,
    },
  ]
}
function getGitHubErrorMessage(
  response: Response,
  fallbackMessage: string,
): string {
  if (response.status === 404) {
    return 'GitHub user not found.'
  }

  if (response.status === 403 || response.status === 429) {
    const resetValue = response.headers.get('x-ratelimit-reset')

    if (resetValue) {
      const resetTime = new Date(Number(resetValue) * 1000)

      return `GitHub API limit reached. Try again after ${resetTime.toLocaleTimeString(
        [],
        {
          hour: '2-digit',
          minute: '2-digit',
        },
      )}.`
    }

    return 'GitHub API limit reached. Please wait and try again later.'
  }

  return fallbackMessage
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
    const recommendations =
  profile && repositories.length > 0
    ? generateRecommendations(profile, repositories)
    : []
    const bestRepositoryId =
  repositories.length > 0
    ? [...repositories]
        .filter((repository) => !repository.fork && !repository.archived)
        .sort(
          (firstRepository, secondRepository) =>
            calculateRepositoryScore(secondRepository) -
            calculateRepositoryScore(firstRepository),
        )[0]?.id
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

      if (!response.ok) {
  throw new Error(
    getGitHubErrorMessage(
      response,
      'Something went wrong while loading the profile.',
    ),
  )
}

      const data: GitHubProfile = await response.json()
      const profileReadmeResponse = await fetch(
  `https://api.github.com/repos/${encodeURIComponent(
    data.login,
  )}/${encodeURIComponent(data.login)}/readme`,
  {
    headers: {
      Accept: 'application/vnd.github+json',
    },
  },
)

if (profileReadmeResponse.status === 403) {
  throw new Error(
    'GitHub API limit reached. Please wait and try again later.',
  )
}

const profileWithReadme: GitHubProfile = {
  ...data,
  has_profile_readme: profileReadmeResponse.ok,
}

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
  throw new Error(
    getGitHubErrorMessage(
      repositoriesResponse,
      'The profile loaded, but its repositories did not.',
    ),
  )
}

const repositoriesData: GitHubRepository[] =
  await repositoriesResponse.json()


const repositoriesWithReadmes: GitHubRepository[] = []

for (const repository of repositoriesData) {
  const readmeResponse = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(
      data.login,
    )}/${encodeURIComponent(repository.name)}/readme`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    },
  )

  if (
    readmeResponse.status === 403 ||
    readmeResponse.status === 429
  ) {
    throw new Error(
      getGitHubErrorMessage(
        readmeResponse,
        'GitHub API limit reached while checking repository READMEs.',
      ),
    )
  }

  repositoriesWithReadmes.push({
    ...repository,
    has_readme: readmeResponse.ok,
  })
}
setProfile(profileWithReadme)
setRepositories(repositoriesWithReadmes)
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
{loading && (
  <div className="loading-message" role="status" aria-live="polite">
    <span className="loading-spinner" />
    Analyzing the GitHub profile...
  </div>
)}

{error && (
  <p className="error-message" role="alert">
    {error}
  </p>
)}
        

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
  {profile.location && (
    <span>📍 {profile.location}</span>
  )}

  <span>
    Joined{' '}
    {new Date(profile.created_at).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    })}
  </span>

  <span
    className={
      profile.has_profile_readme
        ? 'profile-status-good'
        : 'profile-status-missing'
    }
  >
    {profile.has_profile_readme
      ? '✓ Profile README'
      : '✕ No profile README'}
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
{recommendations.length > 0 && (
  <section className="recommendations-section">
    <div className="recommendations-heading">
      <div>
        <p className="section-label">Improvement plan</p>
        <h2>How to improve this portfolio</h2>
      </div>

      <span>
        {recommendations.filter((item) => item.completed).length} of{' '}
        {recommendations.length} completed
      </span>
    </div>

    <div className="recommendations-list">
      {recommendations.map((recommendation) => (
        <article
          className={`recommendation-card ${
            recommendation.completed ? 'completed' : ''
          }`}
          key={recommendation.title}
        >
          <div className="recommendation-status">
            {recommendation.completed ? '✓' : '!'}
          </div>

          <div className="recommendation-content">
            <div className="recommendation-title-row">
              <h3>{recommendation.title}</h3>
              <span>{recommendation.points} points</span>
            </div>

            <p>{recommendation.description}</p>
          </div>
        </article>
      ))}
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

  <div className="repository-score-group">
    <span className="repository-score">
      {calculateRepositoryScore(repository)}/100
    </span>
    
    {repository.id === bestRepositoryId && (
  <span className="best-repository-label">Best project</span>
)}

    {repository.archived && (
      <span className="archived-label">Archived</span>
    )}
  </div>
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
<span
  className={
    repository.has_readme ? 'status-good' : 'status-missing'
  }
>
  {repository.has_readme ? 'README' : 'No README'}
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