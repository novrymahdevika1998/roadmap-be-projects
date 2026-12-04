const assert = require('node:assert/strict');
const test = require('node:test');
const { fetchUserEvents } = require('../src/github');

function response({ status = 200, body = [], headers = {} } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers(headers),
    async json() {
      return body;
    },
  };
}

test('requests the encoded username and returns the events array', async () => {
  const events = [{ type: 'PushEvent', repo: { name: 'owner/repo' }, payload: {} }];
  let request;
  const fetchImpl = async (url, options) => {
    request = { url, options };
    return response({ body: events });
  };

  assert.deepEqual(await fetchUserEvents('a b', fetchImpl), events);
  assert.equal(request.url, 'https://api.github.com/users/a%20b/events');
  assert.equal(request.options.headers.Accept, 'application/vnd.github+json');
  assert.equal(request.options.headers['User-Agent'], 'github-activity-cli');
});

test('reports an unknown GitHub user for a 404', async () => {
  const fetchImpl = async () => response({ status: 404, body: { message: 'Not Found' } });

  await assert.rejects(
    fetchUserEvents('missing-user', fetchImpl),
    { message: 'GitHub user "missing-user" was not found.' },
  );
});

test('reports GitHub API rate limiting for a 403 rate-limit response', async () => {
  const fetchImpl = async () => response({
    status: 403,
    body: { message: 'API rate limit exceeded' },
    headers: { 'x-ratelimit-remaining': '0' },
  });

  await assert.rejects(
    fetchUserEvents('octocat', fetchImpl),
    { message: 'GitHub API rate limit exceeded. Try again later.' },
  );
});

test('recognizes a secondary rate limit in a 403 body and Retry-After header', async () => {
  const fetchImpl = async () => response({
    status: 403,
    body: { message: 'You have exceeded a secondary rate limit.' },
    headers: {
      'x-ratelimit-remaining': '42',
      'retry-after': '60',
    },
  });

  await assert.rejects(
    fetchUserEvents('octocat', fetchImpl),
    { message: 'GitHub API rate limit exceeded. Try again in 60 seconds.' },
  );
});

test('reports GitHub API rate limiting for a 429 response', async () => {
  const fetchImpl = async () => response({ status: 429, body: { message: 'Too many requests' } });

  await assert.rejects(
    fetchUserEvents('octocat', fetchImpl),
    { message: 'GitHub API rate limit exceeded. Try again later.' },
  );
});

test('reports other HTTP errors without exposing a stack trace', async () => {
  const fetchImpl = async () => response({ status: 503, body: { message: 'Unavailable' } });

  await assert.rejects(
    fetchUserEvents('octocat', fetchImpl),
    { message: 'GitHub API request failed with status 503.' },
  );
});

test('normalizes a rejected network request', async () => {
  const fetchImpl = async () => {
    throw new Error('socket hang up');
  };

  await assert.rejects(
    fetchUserEvents('octocat', fetchImpl),
    { message: 'Unable to reach GitHub API: socket hang up' },
  );
});

test('reports malformed JSON', async () => {
  const fetchImpl = async () => ({
    ok: true,
    status: 200,
    headers: new Headers(),
    async json() {
      throw new SyntaxError('Unexpected token');
    },
  });

  await assert.rejects(
    fetchUserEvents('octocat', fetchImpl),
    { message: 'GitHub API returned invalid JSON.' },
  );
});

test('rejects a valid JSON response that is not an array', async () => {
  const fetchImpl = async () => response({ body: { message: 'not an event list' } });

  await assert.rejects(
    fetchUserEvents('octocat', fetchImpl),
    { message: 'GitHub API returned an unexpected response.' },
  );
});
