import crypto from 'node:crypto';
import { register } from './registry.js';
import { calculate } from '../lib/calc.js';

register({
  name: 'say',
  aliases: ['echo'],
  category: 'Utility',
  description: 'Repeat your text',
  async run({ text, reply }) {
    if (!text) return reply('Usage: .say your text');
    return reply(text);
  },
});

register({
  name: 'calc',
  category: 'Utility',
  description: 'Calculate, e.g. .calc (2+3)*4^2',
  async run({ text, reply }) {
    if (!text) return reply('Usage: .calc 2+3*4');
    try {
      return reply(`🧮 ${text} = ${calculate(text)}`);
    } catch (err) {
      return reply(`❌ ${err.message}`);
    }
  },
});

register({
  name: 'flip',
  aliases: ['coin'],
  category: 'Utility',
  description: 'Flip a coin',
  async run({ reply }) {
    return reply(crypto.randomInt(2) === 0 ? '🪙 Heads' : '🪙 Tails');
  },
});

register({
  name: 'dice',
  category: 'Utility',
  description: 'Roll a dice (default 6 sides)',
  async run({ args, reply }) {
    const sides = Math.min(Math.max(parseInt(args[0], 10) || 6, 2), 1000);
    return reply(`🎲 You rolled ${crypto.randomInt(1, sides + 1)} (d${sides})`);
  },
});

register({
  name: '8ball',
  category: 'Utility',
  description: 'Ask the magic 8-ball',
  async run({ text, reply }) {
    if (!text) return reply('Usage: .8ball will it rain today?');
    const answers = [
      'It is certain.', 'Without a doubt.', 'Yes, definitely.', 'Most likely.',
      'Signs point to yes.', 'Ask again later.', 'Cannot predict now.',
      "Don't count on it.", 'My sources say no.', 'Very doubtful.',
    ];
    return reply(`🎱 ${answers[crypto.randomInt(answers.length)]}`);
  },
});

register({
  name: 'choose',
  category: 'Utility',
  description: 'Pick one: .choose tea|coffee|juice',
  async run({ text, reply }) {
    const options = text.split('|').map((s) => s.trim()).filter(Boolean);
    if (options.length < 2) return reply('Usage: .choose option1|option2|option3');
    return reply(`🎯 I choose: *${options[crypto.randomInt(options.length)]}*`);
  },
});

register({
  name: 'password',
  aliases: ['genpass'],
  category: 'Utility',
  description: 'Generate a strong password',
  async run({ args, reply }) {
    const len = Math.min(Math.max(parseInt(args[0], 10) || 16, 8), 64);
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
    let out = '';
    for (let i = 0; i < len; i++) out += chars[crypto.randomInt(chars.length)];
    return reply(`🔐 ${out}\n\n(Save it somewhere safe. Don't share it in group chats.)`);
  },
});

register({
  name: 'uuid',
  category: 'Utility',
  description: 'Generate a UUID',
  async run({ reply }) {
    return reply(crypto.randomUUID());
  },
});

register({
  name: 'b64e',
  category: 'Utility',
  description: 'Base64 encode text',
  async run({ text, reply }) {
    if (!text) return reply('Usage: .b64e your text');
    return reply(Buffer.from(text, 'utf8').toString('base64'));
  },
});

register({
  name: 'b64d',
  category: 'Utility',
  description: 'Base64 decode text',
  async run({ text, reply }) {
    if (!text) return reply('Usage: .b64d base64text');
    return reply(Buffer.from(text, 'base64').toString('utf8'));
  },
});

register({
  name: 'upper',
  category: 'Utility',
  description: 'Convert text to UPPERCASE',
  async run({ text, reply }) {
    return reply(text ? text.toUpperCase() : 'Usage: .upper your text');
  },
});

register({
  name: 'lower',
  category: 'Utility',
  description: 'Convert text to lowercase',
  async run({ text, reply }) {
    return reply(text ? text.toLowerCase() : 'Usage: .lower your text');
  },
});

register({
  name: 'reverse',
  category: 'Utility',
  description: 'Reverse text',
  async run({ text, reply }) {
    return reply(text ? [...text].reverse().join('') : 'Usage: .reverse your text');
  },
});

register({
  name: 'wc',
  category: 'Utility',
  description: 'Count words and characters',
  async run({ text, reply }) {
    if (!text) return reply('Usage: .wc your text');
    const words = text.trim().split(/\s+/).length;
    return reply(`Words: ${words}\nCharacters: ${[...text].length}`);
  },
});
