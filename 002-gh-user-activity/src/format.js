function formatEvent(event) {
  const type = typeof event?.type === 'string' ? event.type : '';
  const repo = typeof event?.repo?.name === 'string' && event.repo.name.trim()
    ? event.repo.name
    : '';
  const payload = event?.payload && typeof event.payload === 'object'
    ? event.payload
    : {};
  const location = repo ? `in ${repo}` : 'on GitHub';

  switch (type) {
    case 'PushEvent': {
      if (!Array.isArray(payload.commits)) {
        return `Pushed updates ${repo ? `to ${repo}` : 'on GitHub'}`;
      }

      const count = payload.commits.length;
      const noun = count === 1 ? 'commit' : 'commits';
      return `Pushed ${count} ${noun} to ${repo || 'GitHub'}`;
    }
    case 'IssuesEvent':
      if (payload.action === 'opened') {
        return `Opened a new issue ${location}`;
      }
      return `${capitalize(payload.action, 'Updated')} an issue ${location}`;
    case 'WatchEvent':
      return payload.action === 'started'
        ? `Starred ${repo || 'a repository on GitHub'}`
        : `Updated repository watch status ${location}`;
    case 'ForkEvent':
      return `Forked ${repo || 'a repository on GitHub'}`;
    case 'PullRequestEvent':
      if (payload.action === 'opened') {
        return `Opened a new pull request ${location}`;
      }
      return `${capitalize(payload.action, 'Updated')} a pull request ${location}`;
    default:
      return type
        ? `Activity (${type}) ${location}`
        : `Activity ${location}`;
  }
}

function formatEvents(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  return events.map(formatEvent);
}

function capitalize(value, fallback) {
  if (typeof value !== 'string' || value.length === 0) {
    return fallback;
  }

  return `${value[0].toUpperCase()}${value.slice(1)}`;
}

module.exports = { formatEvent, formatEvents };
