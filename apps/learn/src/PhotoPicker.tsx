import { type ChangeEvent, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { ActionButton, Alert } from "./Form";
import { account, Refused, useAccount } from "./lib/account";
import { palette } from "./lib/palette";
import { createSubmitGuard } from "./ui/controls/useForm";
import css from "./PhotoPicker.module.css";

const SIZE = 512, STEP = 24;

/** The photo as it is now, and the way to change it. Without one, the RPN cat stands in. */
export function PhotoPicker() {
  const { user } = useAccount();
  const [picked, setPicked] = useState<ImageBitmap | null>(null);
  const [error, setError] = useState(""), [going, setGoing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const remove = async () => {
    setGoing(true); setError("");
    // The button leaves with the photo, so the focus moves to the one beside it.
    try { await account.photo(null); input.current?.focus(); } catch { setError("Belum kehapus. Coba lagi."); }
    setGoing(false);
  };
  const open = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (file.size > 20_000_000) return setError("Fotonya lebih dari 20 MB. Pilih yang lebih kecil.");
    try {
      const image = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (Math.min(image.width, image.height) < 128) return setError("Fotonya kekecilan. Minimal 128 piksel di tiap sisi.");
      setPicked(image);
    } catch {
      setError("File itu nggak bisa dibuka sebagai foto. Coba JPG atau PNG.");
    }
  };
  return (
    <div className={css.picker} data-picker>
      <img src={user?.photo ?? "/kucing.png"} width="88" height="88" alt={user?.photo ? "Fotomu sekarang" : "Kucing RPN, dipakai selama belum ada foto"} />
      <div>
        <div className="moves">
          <label className="quiet">{user?.photo ? "Ganti foto" : "Pilih foto"}<input ref={input} type="file" accept="image/*" onChange={open} /></label>
          {user?.photo && <ActionButton variant="text" busy={going} onClick={remove}>Hapus<span className="sr"> foto</span></ActionButton>}
        </div>
        <p className={error ? "bad" : "tip"} role={error ? "alert" : undefined}>{error || (user?.photo ? "Kalau dihapus, kamu pakai kucing RPN lagi." : "Nggak wajib. Tanpa foto, kamu pakai kucing ini.")}</p>
      </div>
      {picked && <Crop image={picked} onClose={() => { picked.close(); setPicked(null); }} />}
    </div>
  );
}

/**
 * Pick the square part to keep. What leaves the device is a fresh small drawing,
 * so the location and other data inside the original file never go along.
 */
function Crop({ image, onClose }: { image: ImageBitmap; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const held = useRef<{ x: number; y: number } | null>(null);
  const fit = SIZE / Math.min(image.width, image.height);
  /** Keeps the photo covering the whole square. */
  const place = (x: number, y: number, zoom: number) => {
    const roomX = (image.width * fit * zoom - SIZE) / 2, roomY = (image.height * fit * zoom - SIZE) / 2;
    setView({ x: Math.max(-roomX, Math.min(roomX, x)), y: Math.max(-roomY, Math.min(roomY, y)), zoom });
  };
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    const pen = canvas.current!.getContext("2d")!, w = image.width * fit * view.zoom, h = image.height * fit * view.zoom;
    pen.fillStyle = palette()["--bg"];
    pen.fillRect(0, 0, SIZE, SIZE);
    pen.imageSmoothingQuality = "high";
    pen.drawImage(image, (SIZE - w) / 2 + view.x, (SIZE - h) / 2 + view.y, w, h);
  }, [image, fit, view]);
  const drag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!held.current) return;
    const scale = SIZE / event.currentTarget.getBoundingClientRect().width;
    place(view.x + (event.clientX - held.current.x) * scale, view.y + (event.clientY - held.current.y) * scale, view.zoom);
    held.current = { x: event.clientX, y: event.clientY };
  };
  const nudge = (event: KeyboardEvent) => {
    const by = ({ ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] } as Record<string, [number, number]>)[event.key];
    if (!by) return;
    event.preventDefault();
    place(view.x + by[0], view.y + by[1], view.zoom);
  };
  const guard = useRef(createSubmitGuard());
  const save = () => guard.current.run(async () => {
    setBusy(true); setError("");
    try {
      const photo = await new Promise<Blob | null>((done) => canvas.current!.toBlob(done, "image/jpeg", 0.86));
      if (!photo) throw new Refused(0);
      await account.photo(photo);
      dialog.current?.close();
    } catch (reason) {
      setError(reason instanceof Refused && reason.code === 415 ? "Server menolak foto ini. Coba foto lain." : "Fotonya belum terkirim. Coba lagi.");
      setBusy(false);
    }
  });
  return (
    <dialog ref={dialog} className={css.crop} aria-labelledby="crop" onClose={onClose}>
      <h2 id="crop">Geser fotonya</h2>
      <canvas ref={canvas} width={SIZE} height={SIZE} tabIndex={0} role="img" aria-label="Fotomu. Pakai tombol panah untuk menggeser."
        onPointerDown={(event) => { held.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={drag} onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }} onKeyDown={nudge} />
      <div className={css.size}>
        <label>Besar<input type="range" min="1" max="4" step="0.05" value={view.zoom} onChange={(event) => { const zoom = Number(event.target.value), k = zoom / view.zoom; place(view.x * k, view.y * k, zoom); }} /></label>
        <Alert>{error}</Alert>
      </div>
      <div className={css.moves}><ActionButton variant="quiet" onClick={() => dialog.current?.close()}>Batal</ActionButton><ActionButton busy={busy} onClick={save}>Pakai foto ini</ActionButton></div>
    </dialog>
  );
}
