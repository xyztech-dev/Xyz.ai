import { downloadMediaMessage, jidNormalizedUser } from '@whiskeysockets/baileys';
import pino from 'pino';
import { register } from './registry.js';
import { addHook } from '../hooks.js';
import { state } from '../state.js';
import { numberOf } from '../lib/targets.js';

const silent = pino({ level: 'silent' });

// Background: automatically view status updates when enabled
addHook(async (sock, msg) => {
  if (msg.key.remoteJid !== 'status@broadcast') return;
  if (msg.key.fromMe || !state.features.statusView) return;
  await sock.readMessages([msg.key]);
});

function contextOf(msg) {
  const m = msg.message || {};
  return (
    m.extendedTextMessage?.contextInfo ||
    m.imageMessage?.contextInfo ||
    m.videoMessage?.contextInfo ||
    m.audioMessage?.contextInfo ||
    {}
  );
}

function unwrapViewOnce(quoted) {
  if (quoted.viewOnceMessageV2) return quoted.viewOnceMessageV2.message;
  if (quoted.viewOnceMessageV2Extension) return quoted.viewOnceMessageV2Extension.message;
  if (quoted.viewOnceMessage) return quoted.viewOnceMessage.message;
  return null;
}

async function recoverViewOnce(sock, msg) {
  const info = contextOf(msg);
  if (!info.quotedMessage) throw new Error('Reply to a view-once photo, video or voice note.');

  const inner = unwrapViewOnce(info.quotedMessage);
  if (!inner) throw new Error("That message isn't a view-once message.");

  const type = inner.imageMessage ? 'image' : inner.videoMessage ? 'video' : inner.audioMessage ? 'audio' : null;
  if (!type) throw new Error('Only view-once photos, videos and voice notes are supported.');

  const fakeMsg = {
    key: {
      remoteJid: msg.key.remoteJid,
      id: info.stanzaId,
      participant: info.participant,
      fromMe: false,
    },
    message: inner,
  };

  const buffer = await downloadMediaMessage(fakeMsg, 'buffer', {}, {
    logger: silent,
    reuploadRequest: sock.updateMediaMessage,
  });
  return { type, buffer, media: inner[`${type}Message`] };
}

async function sendRecovered(sock, toJid, { type, buffer, media }) {
  if (type === 'audio') {
    return sock.sendMessage(toJid, {
      audio: buffer,
      mimetype: media.mimetype || 'audio/ogg; codecs=opus',
      ptt: !!media.ptt,
    });
  }
  return sock.sendMessage(toJid, { [type]: buffer, caption: media.caption || '' });
}

// Owner: reopen a view-once media in the same chat
register({
  name: 'vv',
  aliases: ['viewonce'],
  category: 'Owner',
  description: 'Reopen a view-once media (reply to it)',
  ownerOnly: true,
  async run({ sock, msg, jid, reply }) {
    try {
      const media = await recoverViewOnce(sock, msg);
      await sendRecovered(sock, jid, media);
    } catch (err) {
      return reply(`❌ ${err.message}`);
    }
  },
});

// Owner: send a reopened view-once media to your own DM
register({
  name: 'vvp',
  category: 'Owner',
  description: 'Send a view-once media to your DM (reply to it)',
  ownerOnly: true,
  async run({ sock, msg, reply, config }) {
    const owner = config.ownerNumbers[0];
    if (!owner) return reply('OWNER_NUMBER is not set.');
    try {
      const media = await recoverViewOnce(sock, msg);
      await sendRecovered(sock, `${owner}@s.whatsapp.net`, media);
      return reply('✅ Sent to your DM.');
    } catch (err) {
      return reply(`❌ ${err.message}`);
    }
  },
});

// On/off switches for background features
function toggleCommand(name, key, description, onChange) {
  register({
    name,
    category: 'Owner',
    description: `${description} (on/off)`,
    ownerOnly: true,
    async run({ args, sock, reply }) {
      const v = (args[0] || '').toLowerCase();
      if (!['on', 'off'].includes(v)) {
        return reply(`Usage: .${name} on|off\nCurrent: ${state.features[key] ? 'on' : 'off'}`);
      }
      state.features[key] = v === 'on';
      if (onChange) await onChange(sock, state.features[key]);
      return reply(`✅ ${name} is now ${v}.`);
    },
  });
}

toggleCommand('alwaysonline', 'alwaysOnline', 'Keep the bot showing as online', (sock, on) =>
  sock.sendPresenceUpdate(on ? 'available' : 'unavailable')
);

toggleCommand('statusview', 'statusView', 'Automatically view status updates');

// Group: list members who look online
register({
  name: 'listonline',
  aliases: ['online'],
  category: 'Group',
  description: 'List members who look online (partial)',
  groupOnly: true,
  adminOnly: true,
  async run({ sock, jid, group, reply }) {
    const ids = group.metadata.participants.map((p) => jidNormalizedUser(p.id));
    await Promise.all(ids.map((id) => sock.presenceSubscribe(id).catch(() => {})));
    await new Promise((r) => setTimeout(r, 8000));

    const now = Date.now();
    const online = ids.filter((id) => {
      const p = state.presence.get(id);
      return p && ['available', 'composing', 'recording'].includes(p.lastKnownPresence) && now - p.at < 60000;
    });

    if (!online.length) {
      return reply(
        'No members are showing as online right now. WhatsApp only shares online status with some people, so this list can be incomplete.'
      );
    }

    const lines = online.map((id) => `• @${numberOf(id)}`).join('\n');
    return sock.sendMessage(jid, {
      text: `🟢 Online now (${online.length}):\n${lines}\n\nThis list may be incomplete. WhatsApp only shares online status with some people.`,
      mentions: online,
    });
  },
});

// Group: highlighted announcement that tags everyone
register({
  name: 'announcement',
  aliases: ['announce'],
  category: 'Group',
  description: 'Post a highlighted announcement that tags everyone',
  groupOnly: true,
  adminOnly: true,
  async run({ sock, jid, group, text, msg, reply }) {
    if (!text) return reply('Usage: .announcement your message');
    const ids = group.metadata.participants.map((p) => jidNormalizedUser(p.id));
    const body =
      `📢 *ANNOUNCEMENT*\n━━━━━━━━━━━━━━━\n${text}\n━━━━━━━━━━━━━━━\n\n` +
      ids.map((id) => `@${numberOf(id)}`).join(' ');
    return sock.sendMessage(jid, { text: body, mentions: ids }, { quoted: msg });
  },
});
