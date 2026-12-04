const assert = require('node:assert/strict');
const test = require('node:test');
const { formatEvent, formatEvents } = require('../src/format');

const repo = 'kamranahmedse/developer-roadmap';

test('formats a push with multiple commits', () => {
  const event = {
    type: 'PushEvent',
    repo: { name: repo },
    payload: { commits: [{ sha: 'a' }, { sha: 'b' }, { sha: 'c' }] },
  };

  assert.equal(formatEvent(event), 'Pushed 3 commits to kamranahmedse/developer-roadmap');
});

test('uses singular grammar for a one-commit push', () => {
  const event = {
    type: 'PushEvent',
    repo: { name: repo },
    payload: { commits: [{ sha: 'a' }] },
  };

  assert.equal(formatEvent(event), 'Pushed 1 commit to kamranahmedse/developer-roadmap');
});

test('describes an opened issue', () => {
  const event = {
    type: 'IssuesEvent',
    repo: { name: repo },
    payload: { action: 'opened' },
  };

  assert.equal(formatEvent(event), 'Opened a new issue in kamranahmedse/developer-roadmap');
});

test('describes starring a repository', () => {
  const event = {
    type: 'WatchEvent',
    repo: { name: repo },
    payload: { action: 'started' },
  };

  assert.equal(formatEvent(event), 'Starred kamranahmedse/developer-roadmap');
});

test('describes a fork', () => {
  assert.equal(
    formatEvent({ type: 'ForkEvent', repo: { name: repo }, payload: {} }),
    'Forked kamranahmedse/developer-roadmap',
  );
});

test('describes an opened pull request', () => {
  assert.equal(
    formatEvent({
      type: 'PullRequestEvent',
      repo: { name: repo },
      payload: { action: 'opened' },
    }),
    'Opened a new pull request in kamranahmedse/developer-roadmap',
  );
});

test('falls back for unknown and incomplete events', () => {
  assert.equal(
    formatEvent({ type: 'CreateEvent', repo: { name: repo }, payload: {} }),
    'Activity (CreateEvent) in kamranahmedse/developer-roadmap',
  );
  assert.equal(
    formatEvent({ type: 'PushEvent', repo: { name: repo }, payload: {} }),
    'Pushed updates to kamranahmedse/developer-roadmap',
  );
  assert.equal(formatEvent(null), 'Activity on GitHub');
});

test('formats a list of events in order', () => {
  const events = [
    { type: 'ForkEvent', repo: { name: 'owner/first' }, payload: {} },
    { type: 'ForkEvent', repo: { name: 'owner/second' }, payload: {} },
  ];

  assert.deepEqual(formatEvents(events), [
    'Forked owner/first',
    'Forked owner/second',
  ]);
  assert.deepEqual(formatEvents(null), []);
});
