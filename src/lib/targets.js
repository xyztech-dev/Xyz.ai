import { jidNormalizedUser } from '@whiskeysockets/baileys';

export function numberOf(jid = '') {
  return String(jid).split('@')[0].split(':')[0].replace(/\D/g, '');
}

// Finds users from @mentions, from a quoted message, or from numbers typed in args.
export function resolveTargets(msg, args = []) {
  const m = msg.message || {};
  const info =
    m.extendedTextMessage?.contextInfo ||
    m.imageMessage?.contextInfo ||
    m.videoMessage?.contextInfo ||
    {};

  const found = [...(info.mentionedJid || [])];
  if (info.participant) found.push(info.participant);

  for (const arg of args) {
    const digits = arg.replace(/\D/g, '');
    if (digits.length >= 7) found.push(`${digits}@s.whatsapp.net`);
  }

  return [...new Set(found.map((j) => jidNormalizedUser(j)))];
}
