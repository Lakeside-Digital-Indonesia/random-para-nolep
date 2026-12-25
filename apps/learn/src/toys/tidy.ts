const VOID = new Set(["img", "br", "hr", "input", "meta", "link"]);
const tagsOf = (html: string) => [...html.replace(/<!--[\s\S]*?(-->|$)/g, "").matchAll(/<(\/?)([a-z][\w-]*)(?:"[^"]*"|'[^']*'|[^>"'])*(>?)/gi)].map(([, close, name, end]) => ({ close: !!close, name: name!.toLowerCase(), end: !!end }));

/** Sets every line at the depth its braces or tags put it. Only spaces change. */
export function tidy(file: string, text: string) {
  let depth = 0;
  return text.split("\n").map((raw) => {
    const line = raw.trim();
    let change = 0, lowest = 0;
    const steps = file.endsWith(".css")
      ? [...line.matchAll(/[{}]/g)].map(([brace]) => (brace === "{" ? 1 : -1))
      : tagsOf(line).filter(({ name }) => !VOID.has(name)).map(({ close }) => (close ? -1 : 1));
    for (const step of steps) { change += step; lowest = Math.min(lowest, change); }
    const at = Math.max(0, depth + lowest);
    depth = Math.max(0, depth + change);
    return line && "  ".repeat(at) + line;
  }).join("\n");
}

/** What is still half written, in words, or null when the code is whole. */
export function unfinished(file: string, text: string): string | null {
  if (!file.endsWith(".css")) {
    const open: string[] = [];
    for (const { close, name, end } of tagsOf(text)) {
      if (!end) return `Penanda ${name} belum ditutup tanda >`;
      if (VOID.has(name)) continue;
      if (!close) open.push(name);
      else if (open.pop() !== name) return `Ada </${name}> yang nggak cocok dengan pembukanya`;
    }
    return open.length ? `<${open.at(-1)}> belum punya penutup` : null;
  }
  const css = text.replace(/\/\*[\s\S]*?(\*\/|$)/g, "");
  if (css.split("{").length !== css.split("}").length) return "Jumlah { dan } belum sama";
  for (const [, body] of css.matchAll(/\{([^{}]*)\}/g)) {
    for (const part of body!.split(";").map((one) => one.trim()).filter(Boolean)) {
      const [name, ...rest] = part.split(":"), value = rest.join(":").trim();
      if (!rest.length) return `"${part}" belum jadi aturan lengkap`;
      if (!value) return `${name!.trim()} belum ada isinya. Isi, atau hapus barisnya`;
      if (!CSS.supports(name!.trim(), value.replace(/!important$/, "").trim())) return `Browser nggak mengerti "${part.replace(/\s+/g, " ")}"`;
    }
  }
  return null;
}
