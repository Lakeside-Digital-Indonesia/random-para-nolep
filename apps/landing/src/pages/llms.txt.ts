import type { APIRoute } from "astro";
import { topics } from "../lib/topics";

export const GET: APIRoute = ({ site }) => {
  const link = (path: string) => (site ? new URL(path, site).href : path);
  return new Response(`# Random Para Nolep

> Tempat belajar IT gratis dan non-profit berbahasa Indonesia, buat orang yang lebih nyaman belajar dari kamar.

Contoh soal di halaman utama bisa dicoba tanpa akun. Progres disimpan di browser pengunjung.

## Halaman

- [Beranda](${link("/")}): peta belajar dan contoh soal
- [Tentang](${link("/tentang/")}): tujuan, cara dibuat, dan data pengunjung

## Topik contoh soal

${topics.map((topic) => `- ${topic.name}: ${topic.concept}`).join("\n")}
`);
};
