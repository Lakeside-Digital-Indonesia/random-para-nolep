import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const UrlKesimpulan = summary([
  ["Situs dulu, lalu letaknya.", panel("Situs", "/ letaknya")],
  ["Sesudah ? keterangan.", panel("?kata=", "tambahan")],
  ["Pemilik dibaca dari kanan.", panel("Pemilik", "lalu akhiran")],
  ["Ragu? Ketik sendiri.", panel("Ketik", "alamat aslinya")],
], "Alamat web terdiri dari cara membuka, nama situs, letak halaman, dan kadang keterangan. Pemilik situs adalah nama tepat sebelum akhirannya.");
