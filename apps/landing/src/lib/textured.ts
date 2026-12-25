type Canvas = { start(): void | Promise<void>; stop(): void } | null;

/** Mounts a canvas while texture is on and motion is welcome, and hands back to the plain page otherwise. */
export function whenTextured(load: () => Promise<Canvas>) {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const wanted = () => root.dataset.texture === "on" && !calm.matches;
  let mounted: Promise<Canvas> | undefined;
  async function sync() {
    if (!wanted() && !mounted) return;
    mounted ??= load().catch((error) => {
      console.warn("Canvas unavailable, keeping the images.", error);
      return null;
    });
    const canvas = await mounted;
    if (wanted()) canvas?.start();
    else canvas?.stop();
  }
  sync();
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-texture"] });
  calm.addEventListener("change", sync);
}
