# RepoLens

![RepoLens dashboard](screenshots/repolens-dashboard.png)

RepoLens is a GitHub portfolio analyzer for students and junior developers.

Enter a GitHub username to receive a portfolio completeness score, repository quality scores, and practical recommendations for improving the profile.


## Live Demo

[Open RepoLens](https://repolens-ay495vvug-tmpt.vercel.app/)

## Features

- Searches public GitHub profiles
- Calculates a portfolio completeness score out of 100
- Reviews recently updated repositories
- Detects repository READMEs
- Detects GitHub profile READMEs
- Detects descriptions, licenses, languages, and live demos
- Assigns a quality score to every repository
- Highlights the strongest project
- Generates a personalized improvement plan
- Handles invalid users and GitHub API limits
- Includes automated scoring tests
- Runs tests and builds through GitHub Actions

## Built With

- React
- TypeScript
- Vite
- GitHub REST API
- Vitest
- CSS
- GitHub Actions

## How the Score Works

RepoLens checks areas such as:

- Profile bio
- Portfolio or LinkedIn link
- Location
- GitHub profile README
- Public repositories
- Repository descriptions
- Repository READMEs
- Licenses
- Live demos
- Programming languages
- Recent activity
- Original projects

The score measures portfolio completeness. It does not measure a developer's skill or employability.

## Repository Quality Scores

Each displayed repository receives points for:

- Description
- README
- License
- Live demo
- Detected programming language
- Original work
- Recent activity

## Run Locally

Clone the repository:

```bash
git clone https://github.com/Nsralla-ND/repolens.git
```

Open the project:

```bash
cd repolens
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

## Tests

Run the automated tests:

```bash
npm test
```

Create a production build:

```bash
npm run build
```

## Current Limitations

- RepoLens only analyzes public GitHub information.
- GitHub API limits can temporarily prevent repeated searches.
- Only the ten most recently updated repositories are reviewed.
- Repository quality scores are guidelines, not official GitHub scores.
- Private repositories are not included.

## Future Improvements

- GitHub authentication for higher API limits
- Language usage charts
- Search history
- Shareable analysis reports
- More detailed README quality analysis
- Accessibility testing
- Additional automated tests

## What I Learned

This project helped me practice:

- Working with external REST APIs
- Managing asynchronous requests
- Building reusable TypeScript interfaces
- Designing transparent scoring systems
- Handling loading and error states
- Writing automated tests
- Configuring continuous integration
- Creating a responsive user interface

## Author

GitHub: [Nsralla-ND](https://github.com/Nsralla-ND)
