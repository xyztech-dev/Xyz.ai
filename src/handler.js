import { jidNormalizedUser } from '@whiskeysockets/baileys';
import { getCommand } from './commands/registry.js';
import { config } from './config.js';
import { state } from './state.js';
import { numberOf } from './lib/targets.js';

export function extractText(msg) {
  const m = msg.message || {};
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    ''
  );
}

export async function handleMessage(sock, msg) {
  const text = extractText(msg).trim();
  if (!text.startsWith(config.prefix)) return;

  const [rawName, ...args] = text.slice(config.prefix.length).trim().split(/\s+/);
  const cmd = getCommand((rawName || '').toLowerCase());
  if (!cmd) return;

  const jid = msg.key.remoteJid;
  const isGroup = jid.endsWith('@g.us');
  const sender = msg.key.fromMe
    ? jidNormalizedUser(sock.user.id)
    : jidNormalizedUser(msg.key.participant || msg.key.remoteJid);
  const isOwner = msg.key.fromMe || config.ownerNumbers.includes(numberOf(sender));

  if (!isOwner) {
    if (state.banned.has(numberOf(sender))) return;
    if (state.mode === 'private') return;
  }

  const reply = (content) => sock.sendMessage(jid, { text: content }, { quoted: msg });

  if (cmd.ownerOnly && !isOwner) {
    return reply('This command is for the owner only.');
  }

  const ctx = {
    sock, msg, jid, args, text: args.join(' '),
    isOwner, isGroup, sender, reply, config, state,
  };

  if (cmd.groupOnly || cmd.adminOnly || cmd.botAdmin) {
    if (!isGroup) return reply('This command only works in groups.');

    const metadata = await sock.groupMetadata(jid);
    const adminIds = new Set(
      metadata.participants.filter((p) => p.admin).map((p) => jidNormalizedUser(p.id))
    );
    const botId = jidNormalizedUser(sock.user.id);

    ctx.group = {
      metadata,
      isAdmin: isOwner || adminIds.has(sender),
      botIsAdmin: adminIds.has(botId),
    };

    if (cmd.adminOnly && !ctx.group.isAdmin) {
      return reply('Only group admins can use this command.');
    }
    if (cmd.botAdmin && !ctx.group.botIsAdmin) {
      return reply('Make me an admin in this group first.');
    }
  }

  await cmd.run(ctx);
}
