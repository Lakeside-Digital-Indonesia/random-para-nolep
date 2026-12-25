/**
 * Contrast of text over pictures, gradients and canvas, measured from what was painted.
 * The words are made see-through, the screen is captured, and each word's colour is compared with the pixels behind it.
 * contrast.cjs marks the elements it could not judge with data-contrast-check.
 */
const HIDE = `*,*::placeholder { color:transparent!important; -webkit-text-fill-color:transparent!important; text-shadow:none!important; caret-color:transparent!important; transition:none!important; } svg text { fill:transparent!important; }`;

async function checkPixelContrast(page) {
  const words = await page.evaluate(() => {
    const rgba = (text) => { const [r, g, b, a = 1] = text.match(/[\d.]+/g).map(Number); return { r, g, b, a }; };
    return [...document.querySelectorAll("[data-contrast-check]")].flatMap((el) => {
      const style = getComputedStyle(el), typed = "value" in el && typeof el.value === "string" ? el.value : "";
      const texts = [...el.childNodes].filter((node) => node.nodeType === 3 && node.textContent.trim());
      if (!texts.length && !typed) return [];
      const boxes = texts.length ? texts.flatMap((node) => { const range = document.createRange(); range.selectNodeContents(node); return [...range.getClientRects()]; }) : [el.getBoundingClientRect()];
      const seen = boxes.filter((box) => {
        if (box.width < 2 || box.height < 2 || box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) return false;
        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return top && (el.contains(top) || top.contains(el));
      });
      let opacity = 1;
      for (let at = el; at; at = at.parentElement) opacity *= Number(getComputedStyle(at).opacity);
      const size = parseFloat(style.fontSize), color = rgba(style.color);
      return [{
        id: el.dataset.contrastCheck, target: `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").split(" ")[0]} "${(el.textContent || typed).trim().slice(0, 35)}"`,
        boxes: seen.map(({ left, top, width, height }) => ({ left, top, width, height })), color: { ...color, a: color.a * opacity },
        required: size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5,
      }];
    });
  });
  const visible = words.filter((word) => word.boxes.length);
  if (!visible.length) return { findings: [], checkedCount: 0, unseen: words.map((word) => word.target) };

  const cover = await page.addStyleTag({ content: HIDE });
  const picture = (await page.screenshot({ animations: "disabled" })).toString("base64");
  await cover.evaluate((node) => node.remove());
  const results = await page.evaluate(async ({ picture, visible }) => {
    const image = new Image();
    image.src = `data:image/png;base64,${picture}`;
    await image.decode();
    const canvas = document.createElement("canvas"), pen = canvas.getContext("2d", { willReadFrequently: true }), scale = image.width / innerWidth;
    canvas.width = image.width; canvas.height = image.height;
    pen.drawImage(image, 0, 0);
    const line = (c) => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    const light = (r, g, b) => 0.2126 * line(r) + 0.7152 * line(g) + 0.0722 * line(b);
    return visible.map(({ boxes, color, required, ...word }) => {
      const ratios = [];
      for (const box of boxes) {
        const { data } = pen.getImageData(Math.floor(box.left * scale), Math.floor(box.top * scale), Math.max(1, Math.floor(box.width * scale)), Math.max(1, Math.floor(box.height * scale)));
        for (let i = 0; i < data.length; i += 4) {
          const mix = (over, under) => over * color.a + under * (1 - color.a);
          const back = light(data[i], data[i + 1], data[i + 2]), front = light(mix(color.r, data[i]), mix(color.g, data[i + 1]), mix(color.b, data[i + 2]));
          ratios.push((Math.max(back, front) + 0.05) / (Math.min(back, front) + 0.05));
        }
      }
      ratios.sort((a, b) => a - b);
      // One tenth may be grain or an edge. More than that and a letter is lost in it.
      return { ...word, required, ratio: Number(ratios[Math.floor(ratios.length / 10)].toFixed(2)) };
    });
  }, { picture, visible });
  return {
    checkedCount: results.length,
    unseen: words.filter((word) => !word.boxes.length).map((word) => word.target),
    findings: results.filter((word) => word.ratio < word.required).map((word) => ({
      ruleId: "color-contrast-pixels", impact: "serious", category: "contrast", scope: "app", target: word.target, ratio: word.ratio, required: word.required,
      message: `A tenth of the painted background leaves ${word.ratio}:1 or less, below ${word.required}:1`,
    })),
  };
}

module.exports = { checkPixelContrast };
