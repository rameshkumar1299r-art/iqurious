// known answers for equations with charges, in every way people type them
import { balance, isChem, chemTeX } from '../expr.js';
const T = [['MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O', [1, 5, 8, 1, 5, 4]], ['Fe2+ + MnO4- + H+ -> Fe3+ + Mn2+ + H2O', [5, 1, 8, 5, 1, 4]], ['Cr2O7^2- + H^+ + e^- -> Cr^3+ + H2O', [1, 14, 6, 2, 7]], ['Zn -> Zn^2+ + e^-', [1, 1, 2]], ['SO42- + Ba2+ -> BaSO4', [1, 1, 1]], ['Cu + Ag^{+} -> Cu^{2+} + Ag', [1, 2, 1, 2]], ['Al + Cu^2+ -> Al^3+ + Cu', [2, 3, 2, 3]], ['H2+O2->H2O', [2, 1, 2]], ['KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2', [2, 16, 2, 2, 8, 5]], ['NH4+ + OH- -> NH3 + H2O', [1, 1, 1, 1]]];
let bad = 0; for (const [q, w] of T) { const b = balance(q), n = b && [...b.L, ...b.R].map(z => z.n); if (!isChem(q) || JSON.stringify(n) !== JSON.stringify(w)) { bad++; console.log('BAD', q, n, isChem(q)); } }
for (const [q, w] of [['Fe2+ + e^- -> Fe', 'Fe}^{2+}'], ['MnO4- + H+ -> H2O', 'O}_{4}^{-}'], ['SO42- + H+ -> H2O', 'O}_{4}^{2-}']]) if (!chemTeX(q).includes(w)) { bad++; console.log('BAD', chemTeX(q)); }
console.log(`ions: ${T.length + 3} checked, ${bad} bad`); process.exit(bad ? 1 : 0);
