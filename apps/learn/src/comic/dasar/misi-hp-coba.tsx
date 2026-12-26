import { trials } from "../../lessons/dasar";
import { type Case, open } from "./misi-hp-kejadian";

const record: Case = {
  symptom: "Dini mau merekam Moci. Rekaman perlu 3 kotak [RAM] dan 3 kotak penyimpanan, tapi HP-nya menolak.", look: { task: "Cari sebabnya dulu." },
  says: "Moci lagi lucu!", screen: "rekam",
  capacity: 8, work: "GGGGGMM", disk: "VVVFFF", opens: "KKK", writes: "RRR", idle: "K", close: ["G", "M"],
  goal: { more: "Musik tetap jalan dan video lama jangan hilang.", task: "Rekam Moci." }, attempt: "Rekam",
  notes: { ram: "Kamera untuk merekam perlu 3 kotak kosong di sini.", disk: "Rekaman baru (R) perlu 3 kotak kosong di sini." },
  causes: ["ram", "disk"], because: "Rekaman gagal karena ",
  replies: { ram: "RAM cuma punya 1 kotak kosong, kamera perlu 3.", disk: "Penyimpanan cuma punya 2 kotak kosong, rekaman perlu 3.", apps: "Kamera boleh dipakai. Ia cuma belum terbuka." },
  done: ["Kamera (K) mendapat RAM, rekaman (R) masuk penyimpanan.", "Dua ruang tadi sama-sama kurang. Mengatur satu saja belum cukup.", "Dapat videonya!"],
};
/** Neither the question nor a button on the first screen says what to look for. The claim is wrong, and the boxes show it. */
const scanner: Case = {
  symptom: "Dini membuka pemindai untuk gambar Moci. Layarnya hitam. Kata AI, RAM-nya penuh.", look: { task: "Cari buktinya dulu, benar begitu atau tidak." },
  says: "Gelap banget.", screen: "pindai",
  capacity: 9, work: "SSSSMM", disk: "FFFVV", opens: "", writes: "F", idle: "K", forbidden: true, close: ["M"],
  goal: { more: "Musik tetap jalan dan foto lama jangan berkurang.", task: "Pindai gambar Moci." }, attempt: "Coba pindai",
  notes: { ram: "Pemindai (S) sudah terbuka bersama musik (M).", disk: "Hasil pindai perlu 1 kotak kosong di sini." },
  causes: ["apps"], because: "Layar pemindai hitam karena ",
  replies: { ram: "RAM masih punya 3 kotak kosong, dan pemindainya sudah terbuka.", disk: "Penyimpanan masih punya 3 kotak kosong. Hasil pindai muat.", apps: "Pemindai terbuka, tapi tidak boleh memakai kamera." },
  done: ["Moci terlihat. Ruangnya dari tadi cukup, yang kurang izin kamera.", "Tebakan AI juga perlu dicek. Menghentikan musik atau menghapus foto tidak memberi izin.", "Itu dia Moci!"],
};
export const MisiHpCoba = trials("coba", 3, () => open(record), () => open(scanner));
