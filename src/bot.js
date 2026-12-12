import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  jidNormalizedUser,
  makeCacheableSignalKeyStore,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';
import pino from 'pino';
import { config } from './config.js';
import { handleMessage } from './handler.js';
import { runHooks } from './hooks.js';
import { state } from './state.js';

const logger = pino({ level: 'silent' });
let presenceTimer = null;

// Re-sends "available" every 25 seconds so the bot keeps showing online
function keepOnline() {
  if (presenceTimer) clearInterval(presenceTimer);
  presenceTimer = setInterval(() => {
    if (state.sock && state.features.alwaysOnline) {
      state.sock.sendPresenceUpdate('available').catch(() => {});
    }
  }, 25000);
}

export async function startBot() {
  const { state: authState, saveCreds } = await useMultiFileAuthState(config.authDir);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger,
    auth: {
      creds: authState.creds,
      keys: makeCacheableSignalKeyStore(authState.keys, logger),
    },
    browser: ['Ubuntu', 'Chrome', '20.0.04'],
    printQRInTerminal: false,
  });

  state.sock = sock;
  sock.ev.on('creds.update', saveCreds);

  // Store the online status WhatsApp shares for each contact
  sock.ev.on('presence.update', ({ presences = {} }) => {
    for (const [jid, p] of Object.entries(presences)) {
      state.presence.set(jidNormalizedUser(jid), { ...p, at: Date.now() });
    }
  });

  // Pairing code login: only runs when not yet linked
  if (!sock.authState.creds.registered) {
    if (!config.pairingNumber) {
      console.log('Not linked and PAIRING_NUMBER is empty. Set it in your env and restart.');
    } else {
      await new Promise((r) => setTimeout(r, 3000));
      const code = await sock.requestPairingCode(config.pairingNumber);
      const pretty = code.match(/.{1,4}/g)?.join('-') ?? code;
      console.log('================================');
      console.log(`  PAIRING CODE: ${pretty}`);
      console.log('  WhatsApp > Linked devices > Link with phone number');
      console.log('================================');
    }
  }

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      console.log(`${config.botName} is online.`);
      keepOnline();
      if (state.features.alwaysOnline) {
        sock.sendPresenceUpdate('available').catch(() => {});
      }
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;

      if (statusCode === DisconnectReason.loggedOut) {
        console.log('Logged out from WhatsApp. Clear the auth folder and pair again.');
        process.exit(1);
      }

      console.log('Connection closed. Reconnecting...');
      startBot().catch((err) => console.error('Reconnect failed:', err));
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    // 'notify' = new messages from others. Messages you send from your own
    // account (like "Message yourself") arrive as 'append', so accept those too.
    if (type !== 'notify' && type !== 'append') return;
    for (const msg of messages) {
      if (!msg.message) continue;
      if (type === 'append' && !msg.key.fromMe) continue;
      // Skip old messages that WhatsApp syncs when the bot connects
      const age = Date.now() / 1000 - Number(msg.messageTimestamp || 0);
      if (age > 60) continue;
      try {
        await runHooks(sock, msg);
        await handleMessage(sock, msg);
      } catch (err) {
        console.error('Command error:', err);
      }
    }
  });

  return sock;
}
