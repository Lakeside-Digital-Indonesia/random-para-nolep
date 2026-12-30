import { expect, spyOn, test } from "bun:test";
import { Collection, type ModalSubmitInteraction, PermissionFlagsBits as Can, PermissionsBitField } from "discord.js";
import { write } from "./post";

/** One filled-in form, with only the parts of Discord that post.ts touches. */
async function submit({ admin = true, text = "Hello @everyone", fails = false, unrecorded = false, bytes = 0 } = {}) {
  const sent: { content: string }[] = [], said: { content: string; files?: { attachment: Buffer }[] }[] = [];
  await write({
    customId: "post:form", user: { id: "9" }, isButton: () => false,
    memberPermissions: new PermissionsBitField(admin ? Can.ManageGuild : Can.SendMessages),
    reply: async (answer: { content: string }) => said.push(answer), deferReply: async () => {}, editReply: async (answer: { content: string }) => { said.push(answer); if (unrecorded) throw new Error("no"); },
    fields: { getSelectedChannels: () => new Collection([["5", {}]]), getTextInputValue: () => text, getUploadedFiles: () => (bytes ? new Collection([["7", { url: "u", name: "a.png", size: bytes }]]) : null) },
    guild: { channels: { fetch: async () => ({ isSendable: () => true, send: async (message: { content: string }) => { if (fails) throw new Error("no"); sent.push(message); return { url: "link" }; } }) } },
  } as unknown as ModalSubmitInteraction<"cached">).catch((error) => { if (!unrecorded) throw error; });
  return { sent, said };
}

test("an admin's text goes out, and the admins see who sent it", async () => {
  const { sent, said } = await submit();
  expect(sent.map(({ content }) => content)).toEqual(["Hello @everyone"]);
  expect(said[0].content).toBe("<@9> posted in <#5>: link");
});

test("nobody else can speak as Moci, and an empty form sends nothing", async () => {
  const stranger = await submit({ admin: false }), empty = await submit({ text: "  " });
  expect(stranger.sent.length + empty.sent.length).toBe(0);
  expect(stranger.said[0].content).toContain("Only admins");
});

test("a text that could not be posted is handed back", async () => {
  const log = spyOn(console, "error").mockImplementation(() => {});
  const { said } = await submit({ fails: true });
  log.mockRestore();
  expect(said[0].files![0].attachment.toString()).toBe("Hello @everyone");
});

test("a message that went out is never reported as failed, or it gets posted twice", async () => {
  const { sent, said } = await submit({ unrecorded: true });
  expect(sent.length).toBe(1);
  expect(said.map(({ content }) => content)).toEqual(["<@9> posted in <#5>: link"]);
});

test("files too heavy for the bot's memory are refused, and the text is handed back", async () => {
  const { sent, said } = await submit({ bytes: 26_000_000 });
  expect(sent).toEqual([]);
  expect(said[0].content).toContain("25 MB");
  expect(said[0].files![0].attachment.toString()).toBe("Hello @everyone");
});
