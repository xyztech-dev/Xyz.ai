import './src/commands/index.js';
import { startBot } from './src/bot.js';

startBot().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
