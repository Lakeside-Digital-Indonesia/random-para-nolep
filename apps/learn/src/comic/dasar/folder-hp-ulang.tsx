import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { type Folder, shelves, trail, written } from "./folder-hp-kejadian";

const linked = ["Salinan ikut berubah kalau aslinya diubah.", "Menyalin membuat file baru. Mengubah yang satu tidak mengubah yang lain."] as const;
const stays = ["Memindah meninggalkan satu file di tempat lama.", "Memindah hanya mengganti foldernya. File-nya tetap satu."] as const;
const doubles = ["Menyalin memindahkan file ke folder baru.", "Menyalin menambah satu file. Yang lama tetap di tempatnya."] as const;
const inner = ["Folder paling kiri langsung berisi file-nya.", "Letak dibaca dari luar ke dalam. Folder tepat sebelum nama file yang berisi file itu."] as const;
const named = ["File dikenali dari namanya saja.", "Letak file terdiri dari urutan folder dan namanya. Nama yang sama bisa ada di folder berbeda."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const drawing = (did: string, says: string, from: Folder[], to: Folder[], look: string[], own: Own): Variant => ({
  ask: `Folder Gambar di HP Raka berisi naga.jpg. ${did}`, task: "Bagaimana naga.jpg di folder Gambar?", says, why: "Kenapa begitu?", before: shelves(from, [], "Raka"), after: shelves(to, look, "Raka"), ...own,
});
const start: Folder[] = [{ name: "Gambar", files: ["naga.jpg"] }, { name: "Lomba", files: [] }];
const states = ["Tidak ada lagi", "Ada, tanpa topi", "Ada, bertopi"];

const report = (place: string, says: string, steps: string[], look: number, own: Own): Variant => ({
  ask: `Kakek mencari peta.jpg di HP-nya. Letaknya tertulis di gambar.`, task: "Folder mana yang langsung berisi peta.jpg?", says, why: "Dari mana kamu tahu?", before: written(place, "Kakek"), after: trail(steps, [look], "Kakek"), ...own,
});

export const folderHpCases: Cases = [
  {
    hint: "Memindah: file-nya tetap satu dan foldernya berganti. Menyalin: jadi dua file yang terpisah.",
    same: { ask: "moci.jpg dan naga.jpg mengikuti aturan yang sama.", more: "Hitung dulu berapa file-nya, lalu lihat file mana yang diubah.", lesson: ["moci.jpg", "disalin,", "satu bertopi"], today: ["naga.jpg", "hitung file,", "cek folder"] },
    variants: [
      drawing("Ia menyalinnya ke Lomba, lalu memberi topi pada salinannya.", "Naganya ikut bertopi?", start, [start[0]!, { name: "Lomba", files: [{ name: "naga.jpg", hat: true }] }], ["Gambar/naga.jpg"], { found: "Naga di folder Gambar masih ada, tanpa topi.",
        choices: [wrong(states[0]!, "Menyalin tidak menghapus yang lama.", doubles), right(states[1]!), wrong(states[2]!, "Yang diberi topi file di folder Lomba.", linked)],
        reasons: [right("Salinan file terpisah"), wrong("Topinya belum disimpan", "Topinya tersimpan, di file yang satunya.", linked), wrong("File-nya cuma satu", "Sesudah disalin ada dua file.", doubles)] }),
      drawing("Ia memindahkannya ke Lomba, lalu memberi topi di sana.", "Kalau dipindah?", start, [{ name: "Gambar", files: [] }, { name: "Lomba", files: [{ name: "naga.jpg", hat: true }] }], ["Lomba/naga.jpg"], { found: "naga.jpg tidak ada lagi di folder Gambar.",
        choices: [right(states[0]!), wrong(states[1]!, "Itu kalau disalin. Memindah tidak meninggalkan file.", stays), wrong(states[2]!, "Yang bertopi ada di folder Lomba.", stays)],
        reasons: [wrong("naga.jpg terhapus", "File-nya ada di folder Lomba.", stays), right("File-nya tetap satu"), wrong("Topi mengganti namanya", "Namanya tetap naga.jpg.", named)] }),
      drawing("Ia memberinya topi, lalu menyalinnya ke Lomba.", "Urutannya dibalik.", start, [{ name: "Gambar", files: [{ name: "naga.jpg", hat: true }] }, { name: "Lomba", files: [{ name: "naga.jpg", hat: true }] }], ["Gambar/naga.jpg"], { found: "Naga di folder Gambar masih ada dan bertopi.",
        choices: [wrong(states[0]!, "Menyalin tidak menghapus yang lama.", doubles), wrong(states[1]!, "Topinya diberikan sebelum disalin.", linked), right(states[2]!)],
        reasons: [wrong("Salinan mengubah aslinya", "Salinan tidak mengubah file lama. Topinya memang sudah ada.", linked), wrong("Namanya sama", "Nama yang sama tidak menghubungkan dua file.", named), right("Topi diberi lebih dulu")] }),
    ],
  },
  {
    hint: "Baca dari kiri ke kanan. Folder paling kiri paling luar. Folder tepat sebelum nama file yang berisi file itu.",
    same: { ask: "Letak jadwal.jpg dan peta.jpg dibaca dengan cara yang sama.", more: "Dari luar ke dalam, dan nama file paling akhir.", lesson: ["jadwal.jpg", "di dalam", "Ujian"], today: ["peta.jpg", "baca dari", "kiri"] },
    variants: [
      report("Foto / Jalan / Desa / peta.jpg", "Peta ke desa.", ["Foto", "Jalan", "Desa", "peta.jpg"], 2, { found: "peta.jpg ada di dalam folder Desa.",
        choices: [wrong("Foto", "Foto paling luar. Masih ada dua folder di dalamnya.", inner), wrong("Jalan", "Jalan berisi folder Desa.", inner), right("Desa")],
        reasons: [right("Tepat sebelum namanya"), wrong("Paling dekat ke kiri", "Yang paling kiri malah paling luar.", inner), wrong("Namanya cocok", "Isi folder tidak ditentukan oleh arti namanya.", named)] }),
      report("Desa / Jalan / peta.jpg", "Kok beda lagi?", ["Desa", "Jalan", "peta.jpg"], 1, { found: "peta.jpg ada di dalam folder Jalan.",
        choices: [wrong("Desa", "Desa paling luar. Di dalamnya ada folder Jalan.", inner), right("Jalan"), wrong("Foto", "Folder Foto tidak ada di letak ini.", named)],
        reasons: [wrong("Jalan dibuka paling dulu", "Yang dibuka paling dulu Desa, karena paling kiri.", inner), right("Tepat sebelum namanya"), wrong("Peta pasti soal jalan", "Isi folder tidak ditentukan oleh arti namanya.", named)] }),
      report("Jalan / Desa / Foto / peta.jpg", "Yang ini panjang.", ["Jalan", "Desa", "Foto", "peta.jpg"], 2, { found: "peta.jpg ada di dalam folder Foto.",
        choices: [right("Foto"), wrong("Jalan", "Jalan paling luar. Masih ada dua folder di dalamnya.", inner), wrong("Desa", "Desa berisi folder Foto.", inner)],
        reasons: [wrong("peta.jpg itu foto", "Isi folder tidak ditentukan oleh arti namanya.", named), wrong("Foto selalu paling luar", "Di letak ini yang paling luar Jalan.", inner), right("Tepat sebelum namanya")] }),
    ],
  },
];
