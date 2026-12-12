// Hooks run on every incoming message before command routing.
// Use them for background features like auto-viewing statuses.
const hooks = [];

export function addHook(fn) {
  hooks.push(fn);
}

export async function runHooks(sock, msg) {
  for (const fn of hooks) {
    try {
      await fn(sock, msg);
    } catch (err) {
      console.error('Hook error:', err);
    }
  }
}
