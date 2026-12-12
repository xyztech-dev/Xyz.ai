import 'dotenv/config';

const digits = (s = '') => String(s).replace(/\D/g, '');

export const config = {
  botName: process.env.BOT_NAME || 'XYZ AI',
  prefix: process.env.BOT_PREFIX || '.',
  ownerNumbers: (process.env.OWNER_NUMBER || '').split(',').map(digits).filter(Boolean),
  pairingNumber: digits(process.env.PAIRING_NUMBER),
  authDir: process.env.AUTH_DIR || 'auth',
};