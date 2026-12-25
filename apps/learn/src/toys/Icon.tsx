const SHAPES = {
  folder: <><path className="back" d="M2 5h9l3 3h16v19H2z" /><path className="front" d="M2 12h28v15H2z" /></>,
  open: <><path className="back" d="M2 5h9l3 3h14v19H2z" /><path className="front" d="M7 14h25l-5 13H2z" /></>,
  photo: <><path className="sheet-of" d="M4 5h24v22H4z" /><path className="mark-on" d="M7 24l6-9 5 6 3-4 4 7zM20 9h4v4h-4z" /></>,
  page: <><path className="sheet-of" d="M6 3h14l6 6v20H6z" /><path className="mark-on" d="M10 13h12v2H10zM10 18h12v2H10zM10 23h8v2h-8z" /></>,
  laptop: <><path className="sheet-of" d="M5 6h22v15H5z" /><path className="mark-on" d="M1 23h30v4H1z" /></>,
};
export const Icon = ({ kind }: { kind: keyof typeof SHAPES }) => <svg className="icon" viewBox="0 0 32 32" aria-hidden="true">{SHAPES[kind]}</svg>;
