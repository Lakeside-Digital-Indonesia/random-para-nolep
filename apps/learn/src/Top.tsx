import { type ReactNode, useRef } from "react";
import emblem from "../../landing/src/assets/emblem.svg";
import { ActionButton } from "./ui/controls/Action";
import { choose, type Settings, useSettings } from "./lib/settings";
import css from "./Top.module.css";

/** The cat's face and the name. */
export const Brand = ({ home = true }: { home?: boolean }) => {
  const face = <><img src={emblem} width="36" height="30" alt="" /><span>Random Para Nolep</span></>;
  return home ? <a className="brand" href="#/" aria-label="Random Para Nolep, ke menu">{face}</a> : <span className="brand">{face}</span>;
};

/** The bar with the name on it. */
export const Top = ({ home, children }: { home?: boolean; children?: ReactNode }) => (
  <header className="bar top"><Brand home={home} /><i className="slashes" aria-hidden="true" />{children}<SettingsButton /></header>
);

const CHOICES: { [K in keyof Settings]: { name: string; note: string; of: [Settings[K], string][] } } = {
  texture: { name: "Tekstur", note: "Titik, butiran, dan garis layar tabung.", of: [["full", "Penuh"], ["light", "Ringan"], ["off", "Mati"]] },
  motion: { name: "Gerak", note: "Perpindahan dan animasi.", of: [["on", "Nyala"], ["off", "Mati"]] },
  size: { name: "Ukuran huruf", note: "Untuk semua tulisan.", of: [["normal", "Biasa"], ["big", "Besar"]] },
};

/** Opens the choices about looks. They apply at once, so there is nothing to save. */
export function SettingsButton() {
  const box = useRef<HTMLDialogElement>(null), now = useSettings();
  return (
    <>
      <button type="button" className={`gear ${css.gear}`} aria-label="Pengaturan tampilan" aria-haspopup="dialog" onClick={() => box.current?.showModal()}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M2 5h11v3H2zM19 5h3v3h-3zM2 16h3v3H2zM11 16h11v3H11zM14 2h4v9h-4zM6 13h4v9H6z" /></svg>
      </button>
      {/* A press outside the box lands on the dialog itself. */}
      <dialog ref={box} className={`settings ${css.settings}`} aria-labelledby="settings" onClick={(event) => { if (event.target === box.current) box.current.close(); }}>
        <div>
          <h2 id="settings">Tampilan</h2>
          <div className={css.choices}>
            {(Object.keys(CHOICES) as (keyof Settings)[]).map((key) => (
              <fieldset key={key}>
                <legend>{CHOICES[key].name}</legend>
                <div>{CHOICES[key].of.map(([value, name]) => <button type="button" key={value} aria-pressed={now[key] === value} onClick={() => choose({ [key]: value })}>{name}</button>)}</div>
                <p>{CHOICES[key].note}</p>
              </fieldset>
            ))}
          </div>
          <ActionButton className={css.done} onClick={() => box.current?.close()}>Selesai</ActionButton>
        </div>
      </dialog>
    </>
  );
}
