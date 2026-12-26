import { localDay } from "./journal";

/**
 * "Nanti aja" on the review queue. It quiets the menu until local midnight and changes no date or count,
 * so it is no event in the journal and stays on this device.
 */
const KEY = "rpn.learn.later.v1";
/** Without storage the choice lasts until the tab closes. */
let chosen = 0;

export const later = {
  choose() {
    chosen = localDay(new Date());
    try { localStorage.setItem(KEY, String(chosen)); } catch {}
  },
  isToday() {
    let day = chosen;
    try { day = Number(localStorage.getItem(KEY) ?? chosen); } catch {}
    return day === localDay(new Date());
  },
};
