import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles";

const gallery = () => location.hash === "#/gaya";
const preview = import.meta.env.DEV && gallery();
if (import.meta.env.DEV) {
  // Cross this boundary with a fresh module graph, including on browser history navigation.
  addEventListener("hashchange", () => { if (preview !== gallery()) location.reload(); });
}

async function mount() {
  const Root = import.meta.env.DEV && preview
    ? (await import("./dev/Gallery")).Gallery
    : (await import("./App")).App;
  createRoot(document.getElementById("app")!).render(<StrictMode><Root /></StrictMode>);
}
void mount();
