import { type ButtonInteraction, ButtonBuilder, ButtonStyle, ChannelSelectMenuBuilder, ChannelType, channelMention, FileUploadBuilder, LabelBuilder, MessageFlags, ModalBuilder, type ModalSubmitInteraction, PermissionFlagsBits as Can, TextInputBuilder, TextInputStyle, userMention } from "discord.js";
import { posting } from "./text";

export const WRITE = "post:write";
const FORM = "post:form", WHERE = "where", TEXT = "text", FILES = "files", MOST = 2000;
// Files pass through memory, and ten of 10 MB took 348 MB. The container gets 256 MB, and new members wait at the door while it is down.
const MOST_BYTES = 25_000_000;

export const pen = () => new ButtonBuilder().setCustomId(WRITE).setLabel(posting.button).setStyle(ButtonStyle.Primary);

const form = () => new ModalBuilder().setCustomId(FORM).setTitle(posting.button).addLabelComponents(
  new LabelBuilder().setLabel(posting.where).setChannelSelectMenuComponent(new ChannelSelectMenuBuilder().setCustomId(WHERE).setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)),
  new LabelBuilder().setLabel(posting.text).setDescription(posting.hint).setTextInputComponent(new TextInputBuilder().setCustomId(TEXT).setStyle(TextInputStyle.Paragraph).setMaxLength(MOST).setRequired(false)),
  new LabelBuilder().setLabel(posting.files).setFileUploadComponent(new FileUploadBuilder().setCustomId(FILES).setMaxValues(10).setRequired(false)),
);

/** Lets an admin speak as Moci. The channel it lives in is private, but the permission is still checked on every press. */
export async function write(event: ButtonInteraction<"cached"> | ModalSubmitInteraction<"cached">) {
  if (event.customId !== WRITE && event.customId !== FORM) return;
  if (!event.memberPermissions.has(Can.ManageGuild)) { await event.reply({ content: posting.closed, flags: MessageFlags.Ephemeral }); return; }
  if (event.isButton()) { await event.showModal(form()); return; }

  // Everyone in this private channel sees the answer, so the admins know who spoke as Moci.
  await event.deferReply();
  const id = event.fields.getSelectedChannels(WHERE, true).firstKey()!, content = event.fields.getTextInputValue(TEXT).trim();
  const uploads = [...(event.fields.getUploadedFiles(FILES)?.values() ?? [])], files = uploads.map(({ url, name }) => ({ attachment: url, name }));
  const say = (text: string, more = {}) => event.editReply({ content: text, allowedMentions: { parse: [] }, ...more });
  if (!content && !files.length) { await say(posting.empty); return; }
  // The form is gone by now, so hand the text back.
  const back = (why: string) => say(why, content ? { files: [{ attachment: Buffer.from(content), name: "message.txt" }] } : {});
  if (uploads.reduce((sum, { size }) => sum + size, 0) > MOST_BYTES) { await back(posting.heavy); return; }
  let link: string;
  try {
    const to = await event.guild.channels.fetch(id);
    if (!to?.isSendable()) throw new Error(`${id} cannot be written in`);
    link = (await to.send({ content, files, allowedMentions: { parse: ["everyone", "roles", "users"] } })).url;
  } catch (error) {
    console.error("Could not post an admin message:", error);
    await back(posting.failed(channelMention(id)));
    return;
  }
  // Outside the try: a record that fails must not say the message did, or it gets posted twice.
  await say(posting.sent(userMention(event.user.id), channelMention(id), link));
}
