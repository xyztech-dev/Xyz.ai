import os from 'node:os';
import { register, listCommands } from './registry.js';

const startedAt = Date.now();
const ORDER = ['General', 'Utility', 'Fun', 'Group', 'Owner'];
const INDENT = '\u2003\u2003\u2003\u2003\u2003';

function uptime(ms) {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [d && `${d}d`, h && `${h}h`, `${m}m`].filter(Boolean).join(' ');
}

function gb(bytes) {
  return (bytes / 1024 ** 3).toFixed(1);
}

function greeting(tz) {
  const hour = new Date(new Date().toLocaleString('en-US', { timeZone: tz })).getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

register({
  name: 'menu',
  aliases: ['help', 'commands'],
  category: 'General',
  description: 'Show all commands',
  async run({ reply, isOwner, config, msg, state }) {
    const tz = process.env.TIMEZONE || 'Africa/Lagos';
    const now = new Date();
    const time = now.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' });
    const day = now.toLocaleDateString('en-GB', { timeZone: tz, weekday: 'long' });
    const used = os.totalmem() - os.freemem();
    const name = msg.pushName || 'friend';

    const groups = {};
    let total = 0;
    for (const cmd of listCommands()) {
      if (cmd.hidden) continue;
      if (cmd.ownerOnly && !isOwner) continue;
      total++;
      (groups[cmd.category || 'Other'] ||= []).push(cmd);
    }

    const header = [
      '╭━━━━━━━━━━━━━━━━━━━━╮',
      `      ✦ *${config.botName}* ✦`,
      '╰━━━━━━━━━━━━━━━━━━━━╯',
      '',
      `${greeting(tz)}, *${name}*`,
      '',
      `⬡ Prefix   ⇢ ${config.prefix}`,
      `⬡ Commands ⇢ ${total}`,
      `⬡ Uptime   ⇢ ${uptime(Date.now() - startedAt)}`,
      `⬡ Mode     ⇢ ${state.mode}`,
      `⬡ Day      ⇢ ${day}`,
      `⬡ Time     ⇢ ${time}`,
      `⬡ RAM      ⇢ ${gb(used)}/${gb(os.totalmem())}GB`,
    ].join('\n');

    const categories = [...ORDER, ...Object.keys(groups).filter((c) => !ORDER.includes(c))];
    const blocks = [];

    for (const cat of categories) {
      const cmds = groups[cat];
      if (!cmds?.length) continue;
      const lines = [`⬡ ↳ ${cat.toUpperCase()}`];
      for (const cmd of cmds) {
        lines.push(`${INDENT}✣ ${config.prefix}${cmd.name}`);
      }
      blocks.push(lines.join('\n'));
    }

    return reply(`${header}\n\n${blocks.join('\n\n')}`);
  },
});
