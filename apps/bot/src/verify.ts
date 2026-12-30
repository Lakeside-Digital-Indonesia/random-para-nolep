import { ActionRowBuilder, type ButtonInteraction, ButtonBuilder, ButtonStyle, channelMention, type GuildMember, MessageFlags, userMention } from "discord.js";
import { greeting, wordsFor } from "./text";

export type Settings = { role: string; start: string; ask: string; welcome: (text: string, who: string) => Promise<unknown> };

export const OPEN = "verify:open";
// Stops simple spam bots only. Whoever writes one for this server can read the answer; swap in a web captcha if that happens.
const CAT = "verify:cat", ANIMALS = [["verify:dog", "🐶"], [CAT, "🐱"], ["verify:fish", "🐟"]] as const;
const WAIT_MS = 30_000;

const row = (buttons: ButtonBuilder[]) => new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);
export const door = () => row([new ButtonBuilder().setCustomId(OPEN).setLabel("Verify").setStyle(ButtonStyle.Success)]);
const choices = () => row(ANIMALS.map(([id, emoji]) => ({ id, emoji, at: Math.random() })).sort((a, b) => a.at - b.at)
  .map(({ id, emoji }) => new ButtonBuilder().setCustomId(id).setEmoji(emoji).setStyle(ButtonStyle.Secondary)));

/** Answers the presses. What it remembers may be lost in a restart: the role itself is kept by Discord. */
export function verifier({ role, start, ask, welcome }: Settings) {
  const waiting = new Set<string>(), opening = new Set<string>();
  return async (press: ButtonInteraction<"cached">) => {
    const who = press.user.id, words = wordsFor(press.locale), member: GuildMember = press.member;
    if (press.customId === OPEN) {
      const known = member.roles.cache.has(role) ? words.already : waiting.has(who) ? words.wait : null;
      await press.reply({ content: known ?? words.ask, components: known ? [] : [choices()], flags: MessageFlags.Ephemeral });
      return;
    }
    if (!ANIMALS.some(([id]) => id === press.customId)) return;
    // A second press while the first is being handled would greet twice.
    if (opening.has(who)) { await press.deferUpdate(); return; }
    const say = (content: string) => press.editReply({ content, components: [] });
    opening.add(who);
    try {
      await press.deferUpdate();
      if (member.roles.cache.has(role)) { await say(words.already); return; }
      if (waiting.has(who)) { await say(words.wait); return; }
      if (press.customId !== CAT) {
        waiting.add(who);
        setTimeout(() => waiting.delete(who), WAIT_MS).unref();
        await say(words.wrong);
        return;
      }
      try {
        await member.roles.add(role, "Passed verification");
      } catch (error) {
        console.error("Could not give the role:", error);
        await say(words.broken);
        return;
      }
      const to = [channelMention(start), channelMention(ask)] as const;
      // They are in by now, so a greeting that fails must not look like a failed answer.
      await welcome(greeting(userMention(who), ...to), who).catch((error) => console.error("Could not send the greeting:", error));
      await say(words.inside(...to));
    } finally {
      opening.delete(who);
    }
  };
}
