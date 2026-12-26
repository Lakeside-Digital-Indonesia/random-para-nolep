import { MemoriKejadian } from "./memori-kejadian";
import { trials } from "../../lessons/dasar";
import { memoryPractice } from "./memori-coba";
import { MemoriKesimpulan } from "./memori-kesimpulan";

export const scenes = [MemoriKejadian, trials(...memoryPractice), MemoriKesimpulan];
export { memoriCases as cases } from "./memori-ulang";
