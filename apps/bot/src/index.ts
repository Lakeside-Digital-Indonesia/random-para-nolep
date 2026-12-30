import { writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { ActionRowBuilder, type ButtonBuilder, ChannelType, Client, Events, GatewayIntentBits, PermissionFlagsBits as Can, Status, type TextChannel } from "discord.js";
import { pen, WRITE, write } from "./post";
import { panel, posting } from "./text";
import { door, OPEN, verifier } from "./verify";

/** Something an admin has to put right. Said without a stack trace. */
class Wrong extends Error {}
const need = (name: string) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Wrong(`${name} is not set, see .env.example`);
  return value;
};
/** What a new member must never get from a role that is handed out by a button. */
const TOO_MUCH = [Can.Administrator, Can.ManageGuild, Can.ManageRoles, Can.ManageChannels, Can.ManageMessages, Can.ManageWebhooks, Can.KickMembers, Can.BanMembers, Can.ModerateMembers, Can.MentionEveryone];

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

let leaving = false;
/** Ends with the reason. On the server it waits first, because every start is a login and Discord allows only so many a day. */
async function quit(why: unknown) {
  if (leaving) return;
  leaving = true;
  console.error(why instanceof Wrong ? why.message : why);
  await client.destroy().catch(() => {});
  await sleep((Number(process.env.RETRY_AFTER) || 0) * 1000);
  process.exit(1);
}

async function channel(id: string, name: string, needs: bigint[]): Promise<TextChannel> {
  const found = await client.channels.fetch(id).catch(() => null);
  if (found?.type !== ChannelType.GuildText) throw new Wrong(`${name} is not a text channel the bot can see.`);
  const missing = found.permissionsFor(client.user!)?.missing(needs) ?? ["every permission"];
  if (missing.length) throw new Wrong(`In #${found.name}, the bot is missing: ${missing.join(", ")}`);
  return found;
}

/** Restarting must not leave a second panel. */
async function panelOnce(where: TextChannel, button: string, content: string, row: ActionRowBuilder<ButtonBuilder>) {
  const recent = await where.messages.fetch({ limit: 50 });
  const there = recent.some((message) => message.author.id === client.user!.id && JSON.stringify(message.components).includes(button));
  if (!there) await where.send({ content, components: [row] });
}

async function open() {
  const token = need("DISCORD_TOKEN"), role = need("MEMBER_ROLE_ID"), start = need("START_CHANNEL_ID"), ask = need("ASK_CHANNEL_ID");
  const doorId = need("VERIFY_CHANNEL_ID"), welcomeId = need("WELCOME_CHANNEL_ID");
  const ready = new Promise<void>((done) => client.once(Events.ClientReady, () => done()));
  await client.login(token).catch((error) => { throw new Wrong(`Could not log in to Discord: ${error.message}`); });
  await ready;

  const entry = await channel(doorId, "VERIFY_CHANNEL_ID", [Can.ViewChannel, Can.SendMessages, Can.ReadMessageHistory]);
  const hall = await channel(welcomeId, "WELCOME_CHANNEL_ID", [Can.ViewChannel, Can.SendMessages]);
  const { guild } = entry, given = await guild.roles.fetch(role), me = await guild.members.fetchMe();
  if (hall.guildId !== guild.id) throw new Wrong("VERIFY_CHANNEL_ID and WELCOME_CHANNEL_ID are in different servers.");
  if (!given) throw new Wrong("MEMBER_ROLE_ID is not a role in this server.");
  if (!me.permissions.has(Can.ManageRoles)) throw new Wrong("The bot is missing the Manage Roles permission.");
  if (!given.editable) throw new Wrong(`The bot's role must be above the role ${given.name}.`);
  if (given.permissions.any(TOO_MUCH)) throw new Wrong(`The role ${given.name} has moderator permissions. Remove them first, because everyone who passes will get them.`);

  const answer = verifier({ role, start, ask, welcome: (content, who) => hall.send({ content, allowedMentions: { users: [who] } }) });
  client.on(Events.InteractionCreate, (event) => {
    if (!(event.isButton() || event.isModalSubmit()) || !event.inCachedGuild() || event.guildId !== guild.id) return;
    const failed = (error: unknown) => console.error("Could not answer a press:", error);
    if (event.isButton()) answer(event).catch(failed);
    write(event).catch(failed);
  });

  await panelOnce(entry, OPEN, panel, door());
  // Optional, and a mistake here must not keep new members out.
  const desk = process.env.ADMIN_CHANNEL_ID?.trim();
  if (desk) await channel(desk, "ADMIN_CHANNEL_ID", [Can.ViewChannel, Can.SendMessages, Can.ReadMessageHistory])
    .then((where) => panelOnce(where, WRITE, posting.panel, new ActionRowBuilder<ButtonBuilder>().addComponents(pen())))
    .catch((error) => console.error("The admin channel is not in use:", error instanceof Wrong ? error.message : error));

  // Fresh while Discord is connected, so that whoever runs the bot can see from outside when it is not.
  const file = process.env.ALIVE_FILE;
  const beat = () => { if (file && client.ws.shards.size && client.ws.shards.every((shard) => shard.status === Status.Ready)) writeFileSync(file, ""); };
  beat();
  setInterval(beat, 20_000);
  console.log(`Moci is ready in ${guild.name}.`);
}

client.on(Events.Error, (error) => console.error("Discord connection:", error));
// Discord will not take it back, such as after the token was changed. Without this the bot would go on running, deaf.
client.on(Events.ShardDisconnect, ({ code }) => quit(new Wrong(`Discord closed the connection for good, code ${code}. Check the token and the intents.`)));
for (const signal of ["SIGINT", "SIGTERM"] as const) process.once(signal, () => client.destroy().finally(() => process.exit(0)));

await open().catch(quit);
