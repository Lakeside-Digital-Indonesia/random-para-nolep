/**
 * The project that closes a parent skill. A parent without an entry here cannot
 * be handed in yet. Adding one also needs a line in apps/api/src/project.rs.
 */
export type Task = { name: string; /** Parts whose exams come first: all of them. */ parts: string[]; goal: string; checks: string[] };
export const tasks: Record<string, Task> = {
  frontend: {
    name: "Frontend",
    parts: ["isi-halaman", "tampilan", "interaksi", "cara-kerja"],
    goal: "Satu halaman tentang hal yang kamu suka, buatanmu sendiri, dan sudah online.",
    checks: ["Bisa dibuka orang lain lewat link", "Ada judul, bagian, daftar, dan foto yang punya alt", "Di HP, nggak ada yang keluar layar", "Ada satu bagian yang bereaksi waktu dipencet", "Kamu bisa menjelaskan tiap bagian kodenya"],
  },
};
export const projectId = (trunk: string) => `proyek-${trunk}`;
