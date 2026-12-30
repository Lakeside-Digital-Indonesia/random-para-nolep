# Discord bot

Moci keeps the door of the RPN Discord. New people see only the rules and the verify channel. After one easy question they get the Member role, a greeting, and a pointer to the first channel.

The bot does not read chat, uses no privileged intents, and has no database. Discord keeps the roles.

## Set up Discord

Try it on a test server first.

1. In the [Developer Portal](https://discord.com/developers/applications), create an app, open **Bot**, and get the token. Never put it in a chat, a ticket, or the repo.
2. Under **OAuth2**, create an invite link with the `bot` scope and the **View Channels**, **Send Messages**, **Read Message History**, and **Manage Roles** permissions. Open the link to add the bot.
3. Create a **Member** role without moderator permissions. Drag the bot's role above Member and below the admin role.
4. Create `#verify`: `@everyone` can view it but cannot send messages. The bot's role can do both.
5. Make sure the bot's role can also view and send in the welcome channel.
6. Copy `.env.example` to `.env` and fill in the IDs.

The bot checks these permissions when it starts, and stops with an explanation if something is missing.

## Run

```sh
bun run bot       # from the repo root
bun run bot:tes
```

The verify panel is sent once. Restarting the bot does not add another one.

## Post as Moci

Optional. Set `ADMIN_CHANNEL_ID` to a channel that only admins and the bot can see. Moci sends one button there. An admin presses it, picks a channel, then writes a message or attaches images. Members see Moci, and the admin channel records who posted.

- Only people with the **Manage Server** permission can use it, even if someone else gets to see the button.
- The bot needs **Send Messages** in the target channel, and **Mention Everyone** where `@everyone` is used.
- One message holds up to 2,000 characters and 10 files, 25 MB together. Discord also limits each file, usually to 10 MB. Forum channels cannot be picked.
- If `ADMIN_CHANNEL_ID` is wrong, verification keeps working and the log says why.

## Lock the server

The order matters, so that existing members do not suddenly lose access.

1. Start the bot and try to verify with a regular account.
2. Give existing members the Member role, or ask them to press Verify.
3. Give Member the **View Channel** permission in each channel you want to lock, then remove it from `@everyone`.
4. Check the result with an account that does not have the role.

Turn off Discord's own Onboarding. Keep AutoMod and the verified email requirement on, because this question only stops simple spam bots.

## On the server

One process, with no port, domain, or database. RPN runs it as a Docker service, from a single file made with `bun build`. To install it without Docker:

1. Install a Bun version that can read this repo's `bun.lock`. 1.4.2 and 1.5.0 work, 1.3.14 does not.
2. In the repo root, run `bun install --frozen-lockfile --filter @rpn/bot`.
3. Copy `.env.example` to `apps/bot/.env`, fill in the token and the IDs, then run `chmod 600 apps/bot/.env`. Type the token on the server itself, never through a chat.
4. Register a service, for example `/etc/systemd/system/rpn-bot.service`:

```ini
[Unit]
Description=RPN Discord bot
After=network-online.target
Wants=network-online.target

[Service]
User=non-root-user
WorkingDirectory=/path/to/repo/apps/bot
Environment=RETRY_AFTER=300
ExecStart=/path/to/bun src/index.ts
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

5. Start it with `systemctl enable --now rpn-bot`, then read `journalctl -u rpn-bot`. When it works, the log says "Moci is ready in …".

Two settings are for the server only:

- `RETRY_AFTER`: seconds to wait before the bot exits after a failure. Every start is a login, and Discord allows about a thousand a day. Without a pause, one wrong setting uses them up within hours.
- `ALIVE_FILE`: a file that is refreshed every 20 seconds while the bot is connected to Discord. If it is older than 90 seconds, the bot cannot answer presses.

Stop the bot on your laptop once the one on the server is running. Two bots with the same token compete for the presses. The surest way is to reset the token in the Developer Portal and put the new one only on the server.

If Discord closes the connection for good, for example because the token was changed, the bot stops and logs the reason. While the bot is down, new people are held in `#verify`. An admin can give the Member role by hand.
