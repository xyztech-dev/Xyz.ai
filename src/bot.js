import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';
import pino from 'pino';
import { config } from './config.js';
import { handleMessage } from './handler.js';

const logger = pino({ level: 'silent' });

export async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState(config.authDir);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    browser: ['Ubuntu', 'Chrome', '20.0.04'],
    printQRInTerminal: false,
  });

  sock.ev.on('creds.update', saveCreds);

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
    if (type !== 'notify') return;
    for (const msg of messages) {
      if (!msg.message) continue;
      try {
        await handleMessage(sock, msg);
      } catch (err) {
        console.error('Command error:', err);
      }
    }
  });

  return sock;
}
