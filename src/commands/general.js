import { register, listCommands } from './registry.js';
import { state } from '../state.js';

const startedAt = Date.now();

function formatUptime(ms) {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [d && `${d}d`, h && `${h}h`, m && `${m}m`, `${sec}s`].filter(Boolean).join(' ');
}

register({
  name: 'menu',
  aliases: ['help', 'commands'],
  category: 'General',
  description: 'Show all commands',
  async run({ reply, isOwner, config }) {
    const groups = {};
    for (const cmd of listCommands()) {
      if (cmd.hidden) continue;
      if (cmd.ownerOnly && !isOwner) continue;
      (groups[cmd.category || 'Other'] ||= []).push(cmd);
    }

    let out = `╭━━━ ${config.botName} ━━━╮\n`;
    out += `Prefix: ${config.prefix}\n`;
    for (const [category, cmds] of Object.entries(groups)) {
      out += `\n*${category.toUpperCase()}*\n`;
      for (const cmd of cmds) {
        out += `› ${config.prefix}${cmd.name} — ${cmd.description}\n`;
      }
    }
    out += `\n╰━━━━━━━━━━━━━━━━━╯`;
    return reply(out);
  },
});

register({
  name: 'ping',
  category: 'General',
  description: 'Check response speed',
  async run({ reply }) {
    const start = Date.now();
    await reply(`Pong! ${Date.now() - start}ms`);
  },
});

register({
  name: 'alive',
  category: 'General',
  description: 'Bot status',
  async run({ reply, config }) {
    return reply(
      `✅ *${config.botName}* is online\n` +
      `Uptime: ${formatUptime(Date.now() - startedAt)}\n` +
      `Mode: ${state.mode}`
    );
  },
});

register({
  name: 'runtime',
  category: 'General',
  description: 'Show how long the bot has been running',
  async run({ reply }) {
    return reply(`Runtime: ${formatUptime(Date.now() - startedAt)}`);
  },
});

register({
  name: 'time',
  category: 'General',
  description: 'Current date and time',
  async run({ reply }) {
    const tz = process.env.TIMEZONE || 'Africa/Lagos';
    const now = new Date().toLocaleString('en-GB', { timeZone: tz, dateStyle: 'full', timeStyle: 'medium' });
    return reply(`🕒 ${now} (${tz})`);
  },
});

register({
  name: 'owner',
  category: 'General',
  description: 'Show the bot owner contact',
  async run({ reply, config }) {
    const lines = config.ownerNumbers.map((n) => `wa.me/${n}`).join('\n');
    return reply(`👤 Owner:\n${lines || 'Not set'}`);
  },
});

register({
  name: 'id',
  category: 'General',
  description: 'Show chat and user IDs',
  async run({ reply, jid, sender, isGroup }) {
    return reply(`Chat: ${jid}\nYou: ${sender}\nType: ${isGroup ? 'Group' : 'Private chat'}`);
  },
});
