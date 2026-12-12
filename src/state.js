export const state = {
  mode: 'public', // 'public' or 'private' (private = only owner can use the bot)
  banned: new Set(), // phone numbers (digits only) blocked from using the bot
  features: {
    alwaysOnline: true, // keep the bot showing as online
    statusView: false, // automatically view status updates
  },
  presence: new Map(), // latest online status seen for each contact
  sock: null, // the live WhatsApp connection
};
