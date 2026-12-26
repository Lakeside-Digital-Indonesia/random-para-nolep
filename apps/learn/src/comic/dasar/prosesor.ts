import { ProsesorKejadian } from "./prosesor-kejadian";
import { ProsesorCoba } from "./prosesor-coba";
import { ProsesorKesimpulan } from "./prosesor-kesimpulan";

export const scenes = [ProsesorKejadian, ProsesorCoba, ProsesorKesimpulan];
export { prosesorCases as cases } from "./prosesor-ulang";
