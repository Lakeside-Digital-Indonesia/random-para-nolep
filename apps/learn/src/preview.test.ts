/** What a chat app shows under a shared link. It reads index.html as it is, so a wrong address only shows up in the chat. */
import { expect, test } from "bun:test";

test("the link preview points at a picture that exists, has the size it claims, and is light", async () => {
  const html = await Bun.file(`${import.meta.dir}/../index.html`).text();
  const meta = (name: string) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]+)"`))?.[1];
  const home = "https://learn.randomparanolep.org/", image = meta("og:image")!;
  expect(meta("og:url")).toBe(home);
  expect(image).toStartWith(home);
  expect(meta("description")).toBe(meta("og:description")!);
  const bytes = Buffer.from(await Bun.file(`${import.meta.dir}/../public/${image.slice(home.length)}`).arrayBuffer());
  // The frame header of a JPEG (baseline or progressive) holds the height, then the width.
  const frame = Math.max(bytes.indexOf(Buffer.from([0xff, 0xc0, 0x00, 0x11])), bytes.indexOf(Buffer.from([0xff, 0xc2, 0x00, 0x11])));
  expect([bytes.readUInt16BE(frame + 7), bytes.readUInt16BE(frame + 5)]).toEqual([Number(meta("og:image:width")), Number(meta("og:image:height"))]);
  expect(bytes.length).toBeLessThan(300_000);
});
