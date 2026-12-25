import hidden from "../../hidden.module.css";
import one from "./one.module.css";
import two from "./two.module.css";

export function show() {
  document.body.innerHTML = `
    <p id="one" class="${one.disk}">satu</p><p id="two" class="${two.disk}">dua</p><p id="old" class="disk">lama</p>
    <p id="moving" class="${one.moving}">gerak</p><p id="loud" style="animation:x 9s;transition:all 9s">gerak</p>
    <button id="cursor" class="${one.cursor}">tombol</button><p id="photo" class="lost small ${one.photo}">foto</p><button id="go" class="go ${one.go}">tombol</button>
    <p id="hidden" class="${hidden.hidden}">baru</p><p id="sr" class="sr">lama</p><div id="plane" class="plane"></div>`;
}
