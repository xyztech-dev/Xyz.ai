const commands = new Map();

export function register(cmd) {
  for (const name of [cmd.name, ...(cmd.aliases || [])]) {
    commands.set(name.toLowerCase(), cmd);
  }
}

export function getCommand(name) {
  return commands.get(name);
}

export function listCommands() {
  return [...new Set(commands.values())];
}
