export const state = {
  mode: 'public', // 'public' or 'private' (private = only owner can use the bot)
  banned: new Set(), // phone numbers (digits only) blocked from using the bot
};
