import { register } from './registry.js';
import { resolveTargets, numberOf } from '../lib/targets.js';

register({
  name: 'restart',
  category: 'Owner',
  description: 'Restart the bot',
  ownerOnly: true,
  async run({ reply }) {
    await reply('♻️ Restarting...');
    setTimeout(() => process.exit(0), 500);
  },
});

register({
  name: 'mode',
  category: 'Owner',
  description: 'Set public or private mode',
  ownerOnly: true,
  async run({ args, reply, state, config }) {
    const choice = (args[0] || '').toLowerCase();
    if (!['public', 'private'].includes(choice)) {
      return reply(`Usage: ${config.prefix}mode public|private\nCurrent: ${state.mode}`);
    }
    state.mode = choice;
    return reply(`✅ Mode set to *${choice}*.`);
  },
});

register({
  name: 'ban',
  category: 'Owner',
  description: 'Stop a user from using the bot',
  ownerOnly: true,
  async run({ msg, args, state, reply, config }) {
    const targets = resolveTargets(msg, args).filter((id) => !config.ownerNumbers.includes(numberOf(id)));
    if (!targets.length) return reply('Mention, quote, or type the number to ban.');
    targets.forEach((id) => state.banned.add(numberOf(id)));
    return reply(`🚫 Banned ${targets.length} user(s).`);
  },
});

register({
  name: 'unban',
  category: 'Owner',
  description: 'Allow a banned user again',
  ownerOnly: true,
  async run({ msg, args, state, reply }) {
    const targets = resolveTargets(msg, args);
    if (!targets.length) return reply('Mention, quote, or type the number to unban.');
    targets.forEach((id) => state.banned.delete(numberOf(id)));
    return reply('✅ Unbanned.');
  },
});

register({
  name: 'banlist',
  category: 'Owner',
  description: 'Show banned numbers',
  ownerOnly: true,
  async run({ state, reply }) {
    if (!state.banned.size) return reply('No banned users.');
    return reply(`🚫 Banned:\n${[...state.banned].map((n) => `• ${n}`).join('\n')}`);
  },
});

register({
  name: 'block',
  category: 'Owner',
  description: 'Block a user on WhatsApp',
  ownerOnly: true,
  async run({ sock, msg, args, reply }) {
    const targets = resolveTargets(msg, args);
    if (!targets.length) return reply('Mention, quote, or type the number to block.');
    for (const id of targets) await sock.updateBlockStatus(id, 'block');
    return reply(`🚫 Blocked ${targets.length} user(s).`);
  },
});

register({
  name: 'unblock',
  category: 'Owner',
  description: 'Unblock a user on WhatsApp',
  ownerOnly: true,
  async run({ sock, msg, args, reply }) {
    const targets = resolveTargets(msg, args);
    if (!targets.length) return reply('Mention, quote, or type the number to unblock.');
    for (const id of targets) await sock.updateBlockStatus(id, 'unblock');
    return reply(`✅ Unblocked ${targets.length} user(s).`);
  },
});

register({
  name: 'join',
  category: 'Owner',
  description: 'Join a group: .join <invite link>',
  ownerOnly: true,
  async run({ sock, args, reply }) {
    const match = (args[0] || '').match(/chat\.whatsapp\.com\/([\w-]+)/);
    const code = match ? match[1] : args[0];
    if (!code) return reply('Usage: .join https://chat.whatsapp.com/XXXX');
    await sock.groupAcceptInvite(code);
    return reply('✅ Joined the group.');
  },
});

register({
  name: 'leave',
  category: 'Owner',
  description: 'Leave this group',
  ownerOnly: true,
  groupOnly: true,
  async run({ sock, jid }) {
    await sock.groupLeave(jid);
  },
});
