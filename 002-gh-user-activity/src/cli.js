const { formatEvents } = require('./format');
const { fetchUserEvents } = require('./github');

async function runCli(args, dependencies = {}) {
  const username = typeof args?.[0] === 'string' ? args[0].trim() : '';
  const write = dependencies.write || console.log;
  const writeError = dependencies.writeError || console.error;

  if (!username) {
    writeError('Usage: github-activity <username>');
    return 1;
  }

  try {
    const fetchEvents = dependencies.fetchEvents || fetchUserEvents;
    const events = await fetchEvents(username);
    const lines = formatEvents(events);
    if (lines.length === 0) {
      write(`No recent activity found for ${username}.`);
      return 0;
    }

    for (const line of lines) {
      write(line);
    }
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to fetch GitHub activity.';
    writeError(message);
    return 1;
  }
}

async function main(args = process.argv.slice(2)) {
  process.exitCode = await runCli(args);
}

if (require.main === module) {
  main();
}

module.exports = { main, runCli };
