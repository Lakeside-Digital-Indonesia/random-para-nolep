import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** An address in the network at home. Only the last number tells the devices apart. */
export const at = (last: number, net = 1) => `192.168.${net}.${last}`;
export type Device = [name: string, address: string];
export const DINI: Device = ["HP Dini", at(5)], RAKA: Device = ["HP Raka", at(8)], IBU: Device = ["Laptop Ibu", at(3)], PAMAN: Device = ["Tablet Paman", at(18)];

/** The name in the middle of a sentence. HP stays as it is. */
export const inside = (name: string) => name.replace(/^[A-Z](?=[a-z])/, one => one.toLowerCase());

/** A packet on the left and the devices of one Wi-Fi on the right. `got` is the device it came to. */
export function net(packet: [label: string, value: string][], devices: Device[], legend: string[], got = -1): Display {
  const row = 156/packet.length, high = Math.min(74, 164/devices.length - 6), top = (180 - devices.length*(high+6) + 6)/2;
  return { ...picture(<>
    <rect x="4" y="8" width="190" height="164" rx="6" strokeWidth="3" fill="var(--accent)" />
    {packet.map(([label, value], i) => <g key={label} transform={`translate(16 ${12 + i*row})`}>
      <text y={row/2 - 6} fontSize="19" stroke="none">{label}</text>
      <text y={row/2 + 18} fontSize="25" fontWeight="bold" stroke="none">{value}</text>
    </g>)}
    {devices.map(([name, address], i) => <g key={name} transform={`translate(216 ${top + i*(high+6)})`}>
      <rect width="200" height={high} rx="6" strokeWidth={i === got ? 5 : 3} fill={i === got ? "var(--tone-hint)" : "var(--text)"} />
      <text x="12" y={high/2 - 7} fontSize="18" stroke="none">{name}</text>
      <text x="12" y={high/2 + 15} fontSize="25" fontWeight="bold" stroke="none">{address}</text>
    </g>)}
  </>, `Paket. ${packet.map(([label, value]) => `${label}: ${value}.`).join(" ")} Perangkat: ${devices.map(([name, address]) => `${name} ${address}`).join(", ")}.${got < 0 ? "" : ` Paketnya sampai di ${devices.at(got)![0]}.`}`), legend };
}

const home = (to: string, got = -1) => net([["Ke", to], ["Isi", "MAIN YUK"]], [RAKA, IBU], ["Paket Dini", "Satu Wi-Fi"], got);
const sending = (): Experiment => ({
  ask: "HP Dini, HP Raka dan laptop Ibu tersambung ke satu Wi-Fi. Tiap perangkat punya angka sendiri.", more: `Angka HP Raka ${RAKA.at(1)}.`, task: "Kirim paket ke angka itu.",
  display: home(at(8)), says: "Ajak Raka main, ah.",
  moves: [{ label: "Kirim ke angka Raka", next: () => ({
    feedback: "seen", ask: "Paketnya sampai di HP Raka.", more: "Sekarang coba ganti satu angka saja. Yang terakhir, dari 8 jadi 3.", task: "Kirim paket yang sama sekali lagi.",
    display: home(at(8), 0), says: "Sampai!",
    moves: [{ label: "Kirim dengan akhiran 3", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "HP Raka sepi. Paketnya malah sampai di laptop Ibu.", more: "Cuma satu angka yang berbeda. Isinya masih MAIN YUK.",
      display: home(at(3), 1), says: "Ibu yang kuajak main?!", complete: true, go: "Cari tahu soal angkanya",
    }) }],
  }) }],
});

export const NyasarKejadian = trials("kejadian", null, sending);
