import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { SITE, win } from "./pembuka-kejadian";

/** The page of the club, which differs in nothing but the greeting. */
export const greet = (words: string, legend: string) => win(SITE, { text: true, style: true, photo: "there" }, [legend], "", words);

const hello = (): Experiment => ({
  ask: "Dini membuka Klub Moci di Jelajah, aplikasi pembuka web di HP-nya. Situs itu menanyakan namanya.", task: "Isi nama Dini.",
  display: greet("Halo, siapa?", "HP Dini"), says: "Aku Dini!",
  moves: [{ label: "Isi nama Dini", next: () => ({
    feedback: "seen", ask: "Sapaannya jadi Halo, Dini! Dini lalu mematikan HP-nya.", task: "Buka lagi besok paginya.",
    display: greet("Halo, Dini!", "HP Dini"), says: "Sopan, ya.",
    moves: [{ label: "Buka besok pagi", next: () => ({
      feedback: "seen", ask: "Sapaannya masih Halo, Dini! Namanya tidak ditanya lagi.", more: "Dini mengira situsnya sudah kenal dia.", task: "Buka situs yang sama di HP Ibu.",
      display: greet("Halo, Dini!", "HP Dini, besoknya"), says: "Dia ingat aku!",
      moves: [{ label: "Buka di HP Ibu", next: () => ({
        feedback: "seen", mood: "Kaget", ask: "Di HP Ibu, sapaannya kembali jadi Halo, siapa?", more: "Orangnya sama, situsnya sama. Yang berbeda cuma HP-nya.",
        display: greet("Halo, siapa?", "HP Ibu"), says: "Ini aku, lho!", complete: true, go: "Cari di mana diingatnya",
      }) }],
    }) }],
  }) }],
});

export const IngatKejadian = trials("kejadian", null, hello);
