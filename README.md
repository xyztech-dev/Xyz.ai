# XYZ AI

A WhatsApp bot built with [Baileys](https://github.com/WhiskeySockets/Baileys). It supports pairing-code login, a prefix-based command system, group admin tools, fun commands, and owner controls.

## Features

- Pairing-code login (no QR scan needed)
- Prefix commands (default `.`)
- Group admin tools: tag all, hidetag, kick, add, promote, demote, open/close group, invite links
- Utility tools: calculator, password generator, text tools, dice, coin flip
- Fun commands: jokes, quotes, truth or dare, ship, rate
- Owner controls: public/private mode, ban/unban, block/unblock, restart
- Ready to deploy on Railway, Render, Heroku, or a VPS

## Requirements

- Node.js 20 or newer
- A WhatsApp number for the bot (use a secondary number, not your main one)
- A hosting account, or a server you can keep running

## Installation

```bash
git clone https://github.com/YOUR-USERNAME/xyz-ai.git
cd xyz-ai
npm install
cp .env.example .env
```

Edit `.env` and set your values (see Configuration below), then start the bot:

```bash
npm start
```

## Configuration

Set these in your `.env` file, or in your host's environment variables panel.

| Variable | Required | Description |
|---|---|---|
| `BOT_NAME` | No | Name shown in the menu. Default: `XYZ AI` |
| `PREFIX` | No | Command prefix. Default: `.` |
| `OWNER_NUMBER` | Yes | Your number with country code, digits only, e.g. `2348000000000`. Separate multiple owners with commas. |
| `PAIRING_NUMBER` | Yes, first run | The number that will be linked to the bot. Clear it after pairing. |
| `AUTH_DIR` | No | Folder where the WhatsApp login is saved. Default: `auth`. On hosts with temporary disks, point this to a mounted volume. |
| `TIMEZONE` | No | Used by the `time` command. Default: `Africa/Lagos` |

Never commit your `.env` file or the `auth/` folder to GitHub. Both are already listed in `.gitignore`.

## Pairing

1. Start the bot with `PAIRING_NUMBER` set.
2. Read the pairing code from the console or logs.
3. On the phone with the bot number, open **WhatsApp → Linked devices → Link with phone number**.
4. Enter the code.
5. Once the logs show `XYZ AI is online.`, clear `PAIRING_NUMBER` and restart.

If you ever see "Logged out," delete the `auth/` folder, set `PAIRING_NUMBER` again, and pair once more.

## Commands

Replace `.` with your prefix if you changed it.

**General**
- `.menu` (also `.help`, `.commands`): show all commands
- `.ping`: check response speed
- `.alive`: bot status and uptime
- `.runtime`: how long the bot has been running
- `.time`: current date and time
- `.owner`: owner contact
- `.id`: show chat and user IDs

**Utility**
- `.say <text>` (`.echo`): repeat text
- `.calc <expression>`: calculator, e.g. `.calc (2+3)*4^2`
- `.flip` (`.coin`): flip a coin
- `.dice [sides]`: roll a dice
- `.8ball <question>`: magic 8-ball
- `.choose a|b|c`: pick one option
- `.password [length]` (`.genpass`): generate a password
- `.uuid`: generate a UUID
- `.b64e <text>` / `.b64d <text>`: Base64 encode or decode
- `.upper`, `.lower`, `.reverse`, `.wc`: text tools

**Fun**
- `.joke`, `.quote`, `.truth`, `.dare`
- `.rate <idea>`: rate something out of 100
- `.ship name1 name2`: compatibility score

**Group** (groups only; most need admin rights)
- `.groupinfo` (`.ginfo`): group details
- `.admins`: list admins
- `.tagall [message]`: mention all members (admins)
- `.hidetag [message]`: notify all members without a list (admins)
- `.kick @user` (`.remove`): remove a member (admins; bot must be admin)
- `.add <number>`: add a member (admins; bot must be admin)
- `.promote @user` / `.demote @user`: change admin status (admins; bot must be admin)
- `.open` / `.close`: allow or restrict messages to admins (admins; bot must be admin)
- `.link`: get the invite link (admins; bot must be admin)
- `.revoke`: reset the invite link (admins; bot must be admin)
- `.setname <name>` / `.setdesc <text>`: change group name or description (admins; bot must be admin)

**Owner only**
- `.mode public|private`: private mode lets only the owner use the bot
- `.ban @user`, `.unban @user`, `.banlist`: block users from using the bot
- `.block @user`, `.unblock @user`: block or unblock on WhatsApp
- `.join <invite link>`: join a group
- `.leave`: leave the current group
- `.restart`: restart the bot

## Deployment

### Railway (recommended)

1. Create a new project and choose **Deploy from GitHub repo**.
2. Select your `xyz-ai` repo.
3. Open **Variables** and add the values from the Configuration table.
4. Add a **Volume** and mount it at `/data`. Set `AUTH_DIR=/data/auth` so your login survives restarts.
5. Deploy, open the logs, and pair the bot.

### Heroku, Render, or a VPS

- The `Procfile` runs the bot as a worker: `worker: node index.js`
- Set the same environment variables in your host's dashboard.
- On hosts without persistent disks, your login may be lost on restart. Use a volume or a VPS.

### Vercel

Not supported for the bot itself. Vercel does not keep the WhatsApp connection open.

## Safety notes

- Unofficial WhatsApp libraries can get numbers banned. Use a secondary number and avoid spam, mass messaging, or bulk adding.
- Don't share your `auth/` folder or `.env` file with anyone.
- Only use the bot in groups where everyone has agreed to it.

## Project structure

```
xyz-ai/
├── index.js              entry point
├── src/
│   ├── config.js         reads environment variables
│   ├── bot.js            connection, pairing, reconnect
│   ├── handler.js        command routing and permission checks
│   ├── state.js          public/private mode and bans
│   ├── lib/              helper functions
│   └── commands/         one file per command group
├── Procfile
├── package.json
└── .env.example
```

To add a command, create a new file in `src/commands/`, register it with `register({ name, category, description, async run(ctx) {} })`, and import it in `src/commands/index.js`.

## Credits

- [Baileys](https://github.com/WhiskeySockets/Baileys) for the WhatsApp connection library
- [Creator name](https://github.com/CREATOR-USERNAME): inspiration and approval for this project
- [Creator name](https://github.com/CREATOR-USERNAME): inspiration and approval for this project

Replace the creator names and links above with the real ones before publishing.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
