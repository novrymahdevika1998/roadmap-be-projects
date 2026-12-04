# GitHub Activity CLI

Project: [roadmap.sh GitHub User Activity](https://roadmap.sh/projects/github-user-activity)

A dependency-free command-line tool that fetches and summarizes a GitHub user's recent public activity.

## Requirements

- Node.js 18 or newer (uses the built-in `fetch` API)
- npm

## Setup

From this directory, install the package:

```sh
npm install
```

There are no external dependencies.

## Usage

Run through npm:

```sh
npm start -- <username>
```

Or invoke the executable directly:

```sh
node bin/github-activity.js <username>
```

To use the requested `github-activity <username>` command, link the package globally:

```sh
npm link
github-activity <username>
```

Example:

```text
- Pushed 3 commits to kamranahmedse/developer-roadmap
- Opened a new issue in kamranahmedse/developer-roadmap
- Starred kamranahmedse/developer-roadmap
```

The CLI summarizes push, issue, star, fork, and pull-request events. Other event types receive a generic summary. If the user has no recent public activity, it reports that explicitly.

## Errors

A missing username prints usage. An unknown user, GitHub API rate limit, malformed response, or network failure prints a concise error and exits with a nonzero status.

## Tests

Run the test suite with Node's built-in test runner:

```sh
npm test
```

The tests use mocked fetch responses and do not require network access.
