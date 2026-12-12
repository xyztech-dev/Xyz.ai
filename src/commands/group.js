import { jidNormalizedUser } from '@whiskeysockets/baileys';
import { register } from './registry.js';
import { resolveTargets, numberOf } from '../lib/targets.js';

const memberIds = (group) =>
  group.metadata.participants.map((p) => jidNormalizedUser(p.id));

register({
  name: 'groupinfo',
  aliases: ['ginfo'],
  category: 'Group',
  description: 'Show group details',
  groupOnly: true,
  async run({ group, reply }) {
    const m = group.metadata;
    const admins = m.participants.filter((p) => p.admin).length;
    return reply(
      `*${m.subject}*\n` +
      `Members: ${m.participants.length}\n` +
      `Admins: ${admins}\n` +
      `Created: ${new Date(m.creation * 1000).toDateString()}\n\n` +
      `${m.desc || 'No description'}`
    );
  },
});

register({
  name: 'admins',
  category: 'Group',
  description: 'List group admins',
  groupOnly: true,
  async run({ sock, jid, group }) {
    const admins = group.metadata.participants.filter((p) => p.admin);
    const mentions = admins.map((p) => jidNormalizedUser(p.id));
    const lines = mentions.map((id) => `• @${numberOf(id)}`).join('\n');
    return sock.sendMessage(jid, { text: `👑 Admins:\n${lines}`, mentions });
  },
});

register({
  name: 'tagall',
  category: 'Group',
  description: 'Mention every member',
  groupOnly: true,
  adminOnly: true,
  async run({ sock, jid, group, text }) {
    const ids = memberIds(group);
    const body = (text ? `${text}\n\n` : '') + ids.map((id) => `@${numberOf(id)}`).join('\n');
    return sock.sendMessage(jid, { text: body, mentions: ids });
  },
});

register({
  name: 'hidetag',
  category: 'Group',
  description: 'Notify everyone without showing the list',
  groupOnly: true,
  adminOnly: true,
  async run({ sock, jid, group, text, msg }) {
    const ids = memberIds(group);
    const body = text || '📢';
    return sock.sendMessage(jid, { text: body, mentions: ids }, { quoted: msg });
  },
});

register({
  name: 'kick',
  aliases: ['remove'],
  category: 'Group',
  description: 'Remove members: .kick @user',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, msg, args, reply, config }) {
    const targets = resolveTargets(msg, args).filter((id) => {
      const n = numberOf(id);
      return !config.ownerNumbers.includes(n) && n !== numberOf(sock.user.id);
    });
    if (!targets.length) return reply('Mention or quote the user to remove.');
    await sock.groupParticipantsUpdate(jid, targets, 'remove');
    return reply(`✅ Removed ${targets.length} member(s).`);
  },
});

register({
  name: 'add',
  category: 'Group',
  description: 'Add a member by number: .add 2348000000000',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, args, reply }) {
    const targets = args
      .map((a) => a.replace(/\D/g, ''))
      .filter((d) => d.length >= 7)
      .map((d) => `${d}@s.whatsapp.net`);
    if (!targets.length) return reply('Usage: .add 2348000000000');
    await sock.groupParticipantsUpdate(jid, targets, 'add');
    return reply(`✅ Add request sent for ${targets.length} number(s).`);
  },
});

register({
  name: 'promote',
  category: 'Group',
  description: 'Make a member admin',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, msg, args, reply }) {
    const targets = resolveTargets(msg, args);
    if (!targets.length) return reply('Mention or quote the user to promote.');
    await sock.groupParticipantsUpdate(jid, targets, 'promote');
    return reply('✅ Promoted.');
  },
});

register({
  name: 'demote',
  category: 'Group',
  description: 'Remove admin from a member',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, msg, args, reply }) {
    const targets = resolveTargets(msg, args);
    if (!targets.length) return reply('Mention or quote the user to demote.');
    await sock.groupParticipantsUpdate(jid, targets, 'demote');
    return reply('✅ Demoted.');
  },
});

register({
  name: 'open',
  category: 'Group',
  description: 'Let all members send messages',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, reply }) {
    await sock.groupSettingUpdate(jid, 'not_announcement');
    return reply('🔓 Group opened. Everyone can send messages.');
  },
});

register({
  name: 'close',
  category: 'Group',
  description: 'Only admins can send messages',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, reply }) {
    await sock.groupSettingUpdate(jid, 'announcement');
    return reply('🔒 Group closed. Only admins can send messages.');
  },
});

register({
  name: 'link',
  category: 'Group',
  description: 'Get the group invite link',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, reply }) {
    const code = await sock.groupInviteCode(jid);
    return reply(`🔗 https://chat.whatsapp.com/${code}`);
  },
});

register({
  name: 'revoke',
  category: 'Group',
  description: 'Reset the group invite link',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, reply }) {
    const code = await sock.groupRevokeInvite(jid);
    return reply(`♻️ New link: https://chat.whatsapp.com/${code}`);
  },
});

register({
  name: 'setname',
  category: 'Group',
  description: 'Change the group name',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, text, reply }) {
    if (!text) return reply('Usage: .setname New Name');
    await sock.groupUpdateSubject(jid, text);
    return reply('✅ Group name updated.');
  },
});

register({
  name: 'setdesc',
  category: 'Group',
  description: 'Change the group description',
  groupOnly: true,
  adminOnly: true,
  botAdmin: true,
  async run({ sock, jid, text, reply }) {
    await sock.groupUpdateDescription(jid, text || '');
    return reply('✅ Group description updated.');
  },
});
