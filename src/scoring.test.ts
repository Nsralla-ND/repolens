import { describe, expect, it } from 'vitest'
import {
  calculatePortfolioScore,
  calculateRepositoryScore,
  generateRecommendations,
  type GitHubProfile,
  type GitHubRepository,
} from './App'

const completeProfile: GitHubProfile = {
  login: 'test-user',
  name: 'Test User',
  avatar_url: 'https://example.com/avatar.png',
  bio: 'Frontend developer',
  html_url: 'https://github.com/test-user',
  blog: 'https://example.com',
  location: 'Palestine',
  followers: 10,
  following: 5,
  public_repos: 3,
  created_at: '2025-01-01T00:00:00Z',
  has_profile_readme: true,
}

function createRepository(
  overrides: Partial<GitHubRepository> = {},
): GitHubRepository {
  return {
    id: 1,
    name: 'test-project',
    html_url: 'https://github.com/test-user/test-project',
    description: 'A test project',
    homepage: 'https://test-project.example.com',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    fork: false,
    archived: false,
    updated_at: new Date().toISOString(),
    has_readme: true,
    license: {
      name: 'MIT License',
    },
    ...overrides,
  }
}

describe('calculateRepositoryScore', () => {
  it('returns 100 for a complete repository', () => {
    const repository = createRepository()

    expect(calculateRepositoryScore(repository)).toBe(100)
  })

  it('returns 10 for an incomplete original repository', () => {
    const repository = createRepository({
      description: null,
      homepage: null,
      language: null,
      has_readme: false,
      license: null,
      updated_at: '2020-01-01T00:00:00Z',
    })

    expect(calculateRepositoryScore(repository)).toBe(10)
  })
})

describe('calculatePortfolioScore', () => {
  it('returns 100 when every portfolio check passes', () => {
    const repositories = [
      createRepository({ id: 1, language: 'TypeScript' }),
      createRepository({ id: 2, language: 'JavaScript' }),
      createRepository({ id: 3, language: 'TypeScript' }),
    ]

    const result = calculatePortfolioScore(
      completeProfile,
      repositories,
    )

    expect(result.score).toBe(100)
    expect(result.completedChecks).toBe(12)
    expect(result.totalChecks).toBe(12)
  })
})

describe('generateRecommendations', () => {
  it('marks the profile README recommendation as incomplete', () => {
    const profileWithoutReadme = {
      ...completeProfile,
      has_profile_readme: false,
    }

    const recommendations = generateRecommendations(
      profileWithoutReadme,
      [createRepository()],
    )

    const profileReadmeRecommendation = recommendations.find(
      (recommendation) =>
        recommendation.title === 'Create a GitHub profile README',
    )

    expect(profileReadmeRecommendation?.completed).toBe(false)
  })
})