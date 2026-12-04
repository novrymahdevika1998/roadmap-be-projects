const API_URL = 'https://api.github.com/users';

async function fetchUserEvents(username, fetchImpl = globalThis.fetch) {
  const url = `${API_URL}/${encodeURIComponent(username)}/events`;
  let response;

  try {
    response = await fetchImpl(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'github-activity-cli',
      },
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Unknown network error';
    throw new Error(`Unable to reach GitHub API: ${detail}`);
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`GitHub user "${username}" was not found.`);
    }

    if (response.status === 403 || response.status === 429) {
      const remaining = response.headers?.get('x-ratelimit-remaining');
      const retryAfter = response.headers?.get('retry-after');
      let errorMessage = '';

      try {
        const errorBody = await response.json();
        errorMessage = typeof errorBody?.message === 'string'
          ? errorBody.message.toLowerCase()
          : '';
      } catch {
        // Some API error responses don't contain JSON.
      }

      const isRateLimited = response.status === 429
        || remaining === '0'
        || errorMessage.includes('rate limit')
        || Boolean(retryAfter?.trim());

      if (isRateLimited) {
        const seconds = Number(retryAfter);
        const retry = Number.isFinite(seconds) && seconds > 0
          ? `Try again in ${seconds} seconds.`
          : 'Try again later.';
        throw new Error(`GitHub API rate limit exceeded. ${retry}`);
      }
    }

    throw new Error(`GitHub API request failed with status ${response.status}.`);
  }

  let events;
  try {
    events = await response.json();
  } catch {
    throw new Error('GitHub API returned invalid JSON.');
  }

  if (!Array.isArray(events)) {
    throw new Error('GitHub API returned an unexpected response.');
  }

  return events;
}

module.exports = { fetchUserEvents };
