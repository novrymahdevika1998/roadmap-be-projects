const assert = require('node:assert/strict');
const test = require('node:test');
const { runCli } = require('../src/cli');

test('shows usage and skips fetching when username is missing', async () => {
  const errors = [];
  let fetchCalled = false;
  const exitCode = await runCli([], {
    fetchEvents: async () => {
      fetchCalled = true;
      return [];
    },
    write: () => {},
    writeError: (message) => errors.push(message),
  });

  assert.equal(exitCode, 1);
  assert.deepEqual(errors, ['Usage: github-activity <username>']);
  assert.equal(fetchCalled, false);
});

test('shows usage for a whitespace-only username', async () => {
  const errors = [];
  const exitCode = await runCli(['   '], {
    fetchEvents: async () => [],
    write: () => {},
    writeError: (message) => errors.push(message),
  });

  assert.equal(exitCode, 1);
  assert.deepEqual(errors, ['Usage: github-activity <username>']);
});

test('prints each formatted event for a valid username', async () => {
  const output = [];
  const errors = [];
  let requestedUsername;
  const events = [
    { type: 'PushEvent', repo: { name: 'owner/repo' }, payload: { commits: [{ sha: 'a' }] } },
    { type: 'WatchEvent', repo: { name: 'owner/repo' }, payload: { action: 'started' } },
  ];
  const exitCode = await runCli(['octocat'], {
    fetchEvents: async (username) => {
      requestedUsername = username;
      return events;
    },
    write: (line) => output.push(line),
    writeError: (message) => errors.push(message),
  });

  assert.equal(exitCode, 0);
  assert.equal(requestedUsername, 'octocat');
  assert.deepEqual(output, ['Pushed 1 commit to owner/repo', 'Starred owner/repo']);
  assert.deepEqual(errors, []);
});

test('reports when the user has no recent public activity', async () => {
  const output = [];
  const exitCode = await runCli(['quiet-user'], {
    fetchEvents: async () => [],
    write: (line) => output.push(line),
    writeError: () => {},
  });

  assert.equal(exitCode, 0);
  assert.deepEqual(output, ['No recent activity found for quiet-user.']);
});

test('prints a concise error and returns nonzero when fetching fails', async () => {
  const errors = [];
  const output = [];
  const exitCode = await runCli(['octocat'], {
    fetchEvents: async () => {
      throw new Error('Unable to reach GitHub API: socket hang up');
    },
    write: (line) => output.push(line),
    writeError: (message) => errors.push(message),
  });

  assert.equal(exitCode, 1);
  assert.deepEqual(output, []);
  assert.deepEqual(errors, ['Unable to reach GitHub API: socket hang up']);
});
