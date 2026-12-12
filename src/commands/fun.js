import crypto from 'node:crypto';
import { register } from './registry.js';

const pick = (list) => list[crypto.randomInt(list.length)];

const JOKES = [
  'Why do programmers prefer dark mode? Because light attracts bugs.',
  'I told my computer I needed a break. Now it will not stop sending me Kit-Kat ads.',
  'Why did the phone go to therapy? It had too many unresolved apps.',
  'Why was the JavaScript developer sad? Because he did not know how to null his feelings.',
];

const QUOTES = [
  'The best way to predict the future is to build it. — Alan Kay',
  'Simplicity is the ultimate sophistication. — Leonardo da Vinci',
  'Talk is cheap. Show me the code. — Linus Torvalds',
  'Well done is better than well said. — Benjamin Franklin',
];

const TRUTHS = [
  'What is the most embarrassing song on your playlist?',
  'What is the last thing you searched for online?',
  'Who was your first crush?',
];

const DARES = [
  'Send a voice note saying your favourite word backwards.',
  'Change your profile picture to a random emoji for one hour.',
  'Send the last photo in your gallery (only if it is safe to share).',
];

register({ name: 'joke', category: 'Fun', description: 'Random joke', async run({ reply }) { return reply(`😂 ${pick(JOKES)}`); } });
register({ name: 'quote', category: 'Fun', description: 'Random quote', async run({ reply }) { return reply(`💬 ${pick(QUOTES)}`); } });
register({ name: 'truth', category: 'Fun', description: 'Truth question', async run({ reply }) { return reply(`🫣 ${pick(TRUTHS)}`); } });
register({ name: 'dare', category: 'Fun', description: 'Dare challenge', async run({ reply }) { return reply(`🔥 ${pick(DARES)}`); } });

register({
  name: 'rate',
  category: 'Fun',
  description: 'Rate anything out of 100',
  async run({ text, reply }) {
    if (!text) return reply('Usage: .rate your idea');
    return reply(`⭐ I rate "${text}" a solid ${crypto.randomInt(101)}/100`);
  },
});

register({
  name: 'ship',
  category: 'Fun',
  description: 'Compatibility score: .ship Ada Tunde',
  async run({ args, reply }) {
    if (args.length < 2) return reply('Usage: .ship name1 name2');
    const [a, b] = args.map((s) => s.toLowerCase()).sort();
    const hash = [...`${a}${b}`].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const score = hash % 101;
    return reply(`💘 ${args[0]} + ${args[1]} = ${score}% compatible`);
  },
});
