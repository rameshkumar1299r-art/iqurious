/* From a name to SMILES. A list of everyday molecules, each with its known formula so a slip is caught by tests/organic.mjs,
   and a reader for systematic names (2-methylbutan-1-ol, hex-3-ene, ethyl ethanoate, 1,3-dinitrobenzene). */
import { smiles } from './smiles.js';
const T = String.raw`
formaldehyde: C=O | CH2O
acetaldehyde: CC=O | C2H4O
formic acid: OC=O | CH2O2
acetic acid, vinegar acid: CC(=O)O | C2H4O2
acetone: CC(=O)C | C3H6O
acetylene: C#C | C2H2
ethylene: C=C | C2H4
propylene: CC=C | C3H6
ethylene glycol: OCCO | C2H6O2
glycerol, glycerin: OCC(O)CO | C3H8O3
isopropanol, isopropyl alcohol, rubbing alcohol: CC(O)C | C3H8O
diethyl ether: CCOCC | C4H10O
ethyl acetate: CCOC(C)=O | C4H8O2
urea: NC(=O)N | CH4N2O
chloroform: ClC(Cl)Cl | CHCl3
carbon tetrachloride: ClC(Cl)(Cl)Cl | CCl4
isobutane: CC(C)C | C4H10
isopentane: CC(C)CC | C5H12
neopentane: CC(C)(C)C | C5H12
isooctane: CC(C)CC(C)(C)C | C8H18
isoprene: CC(=C)C=C | C5H8
butadiene: C=CC=C | C4H6
benzene, benzene ring: c1ccccc1 | C6H6
toluene: Cc1ccccc1 | C7H8
phenol: Oc1ccccc1 | C6H6O
aniline: Nc1ccccc1 | C6H7N
styrene: C=Cc1ccccc1 | C8H8
benzoic acid: OC(=O)c1ccccc1 | C7H6O2
benzaldehyde: O=Cc1ccccc1 | C7H6O
anisole: COc1ccccc1 | C7H8O
naphthalene: c1ccc2ccccc2c1 | C10H8
anthracene: c1ccc2cc3ccccc3cc2c1 | C14H10
phenanthrene: c1ccc2c(c1)ccc1ccccc12 | C14H10
pyrene: c1cc2ccc3cccc4ccc(c1)c2c34 | C16H10
biphenyl: c1ccc(cc1)c1ccccc1 | C12H10
pyridine: c1ccncc1 | C5H5N
pyrrole: c1cc[nH]c1 | C4H5N
furan: c1ccoc1 | C4H4O
thiophene: c1ccsc1 | C4H4S
imidazole: c1c[nH]cn1 | C3H4N2
pyrimidine: c1cncnc1 | C4H4N2
purine: c1ncc2[nH]cnc2n1 | C5H4N4
indole: c1ccc2[nH]ccc2c1 | C8H7N
quinoline: c1ccc2ncccc2c1 | C9H7N
tetrahydrofuran, thf: C1CCOC1 | C4H8O
aspirin, acetylsalicylic acid: CC(=O)Oc1ccccc1C(=O)O | C9H8O4
salicylic acid: OC(=O)c1ccccc1O | C7H6O3
paracetamol, acetaminophen, tylenol: CC(=O)Nc1ccc(O)cc1 | C8H9NO2
ibuprofen: CC(C)Cc1ccc(cc1)C(C)C(=O)O | C13H18O2
naproxen: COc1ccc2cc(ccc2c1)C(C)C(=O)O | C14H14O3
caffeine: Cn1cnc2c1c(=O)n(C)c(=O)n2C | C8H10N4O2
theobromine: Cn1cnc2c1c(=O)[nH]c(=O)n2C | C7H8N4O2
nicotine: CN1CCCC1c1cccnc1 | C10H14N2
penicillin g, penicillin, benzylpenicillin: CC1(C)SC2C(NC(=O)Cc3ccccc3)C(=O)N2C1C(=O)O | C16H18N2O4S
amoxicillin: CC1(C)SC2C(NC(=O)C(N)c3ccc(O)cc3)C(=O)N2C1C(=O)O | C16H19N3O5S
sulfanilamide: Nc1ccc(cc1)S(N)(=O)=O | C6H8N2O2S
metformin: CN(C)C(=N)NC(=N)N | C4H11N5
lidocaine: CCN(CC)CC(=O)Nc1c(C)cccc1C | C14H22N2O
diazepam: CN1C(=O)CN=C(c2ccccc2)c2cc(Cl)ccc12 | C16H13ClN2O
dopamine: NCCc1ccc(O)c(O)c1 | C8H11NO2
adrenaline, epinephrine: CNCC(O)c1ccc(O)c(O)c1 | C9H13NO3
noradrenaline, norepinephrine: NCC(O)c1ccc(O)c(O)c1 | C8H11NO3
serotonin: NCCc1c[nH]c2ccc(O)cc12 | C10H12N2O
melatonin: COc1ccc2[nH]cc(CCNC(C)=O)c2c1 | C13H16N2O2
histamine: NCCc1c[nH]cn1 | C5H9N3
acetylcholine: CC(=O)OCC[N+](C)(C)C | C7H16NO2
gaba, gamma aminobutyric acid: NCCCC(=O)O | C4H9NO2
testosterone: CC12CCC3C(CCC4=CC(=O)CCC34C)C1CCC2O | C19H28O2
oestradiol, estradiol: CC12CCC3c4ccc(O)cc4CCC3C1CCC2O | C18H24O2
progesterone: CC(=O)C1CCC2C1(C)CCC1C2CCC2=CC(=O)CCC12C | C21H30O2
cortisol, hydrocortisone: CC12CCC(=O)C=C1CCC1C2C(O)CC2(C)C1CCC2(O)C(=O)CO | C21H30O5
cholesterol: CC(C)CCCC(C)C1CCC2C3CC=C4CC(O)CCC4(C)C3CCC12C | C27H46O
glucose: OCC1OC(O)C(O)C(O)C1O | C6H12O6
fructose: OCC1OC(O)(CO)C(O)C1O | C6H12O6
ribose: OCC1OC(O)C(O)C1O | C5H10O5
deoxyribose: OCC1OC(O)CC1O | C5H10O4
sucrose, table sugar: OCC1OC(OC2(CO)OC(CO)C(O)C2O)C(O)C(O)C1O | C12H22O11
lactose: OCC1OC(OC2C(CO)OC(O)C(O)C2O)C(O)C(O)C1O | C12H22O11
adenine: Nc1ncnc2[nH]cnc12 | C5H5N5
guanine: Nc1nc2[nH]cnc2c(=O)[nH]1 | C5H5N5O
cytosine: Nc1cc[nH]c(=O)n1 | C4H5N3O
thymine: Cc1c[nH]c(=O)[nH]c1=O | C5H6N2O2
uracil: O=c1cc[nH]c(=O)[nH]1 | C4H4N2O2
adenosine triphosphate, atp molecule: Nc1ncnc2c1ncn2C1OC(COP(=O)(O)OP(=O)(O)OP(=O)(O)O)C(O)C1O | C10H16N5O13P3
glycine: NCC(=O)O | C2H5NO2
alanine: CC(N)C(=O)O | C3H7NO2
valine: CC(C)C(N)C(=O)O | C5H11NO2
leucine: CC(C)CC(N)C(=O)O | C6H13NO2
isoleucine: CCC(C)C(N)C(=O)O | C6H13NO2
serine: NC(CO)C(=O)O | C3H7NO3
threonine: CC(O)C(N)C(=O)O | C4H9NO3
cysteine: NC(CS)C(=O)O | C3H7NO2S
methionine: CSCCC(N)C(=O)O | C5H11NO2S
proline: OC(=O)C1CCCN1 | C5H9NO2
phenylalanine: NC(Cc1ccccc1)C(=O)O | C9H11NO2
tyrosine: NC(Cc1ccc(O)cc1)C(=O)O | C9H11NO3
tryptophan: NC(Cc1c[nH]c2ccccc12)C(=O)O | C11H12N2O2
histidine: NC(Cc1c[nH]cn1)C(=O)O | C6H9N3O2
lysine: NCCCCC(N)C(=O)O | C6H14N2O2
arginine: NC(=N)NCCCC(N)C(=O)O | C6H14N4O2
aspartic acid: NC(CC(=O)O)C(=O)O | C4H7NO4
glutamic acid: NC(CCC(=O)O)C(=O)O | C5H9NO4
asparagine: NC(CC(N)=O)C(=O)O | C4H8N2O3
glutamine: NC(CCC(N)=O)C(=O)O | C5H10N2O3
lactic acid: CC(O)C(=O)O | C3H6O3
pyruvic acid: CC(=O)C(=O)O | C3H4O3
citric acid: OC(=O)CC(O)(CC(=O)O)C(=O)O | C6H8O7
oxalic acid: OC(=O)C(=O)O | C2H2O4
succinic acid: OC(=O)CCC(=O)O | C4H6O4
malic acid: OC(=O)CC(O)C(=O)O | C4H6O5
fumaric acid: OC(=O)/C=C/C(=O)O | C4H4O4
maleic acid: OC(=O)/C=C\C(=O)O | C4H4O4
tartaric acid: OC(=O)C(O)C(O)C(=O)O | C4H6O6
adipic acid: OC(=O)CCCCC(=O)O | C6H10O4
ascorbic acid, vitamin c: OCC(O)C1OC(=O)C(O)=C1O | C6H8O6
retinol, vitamin a: CC1=C(C(C)(C)CCC1)/C=C/C(C)=C/C=C/C(C)=C/CO | C20H30O
stearic acid: CCCCCCCCCCCCCCCCCC(=O)O | C18H36O2
palmitic acid: CCCCCCCCCCCCCCCC(=O)O | C16H32O2
oleic acid: CCCCCCCC/C=C\CCCCCCCC(=O)O | C18H34O2
linoleic acid: CCCCC/C=C\C/C=C\CCCCCCCC(=O)O | C18H32O2
menthol: CC1CCC(C(C)C)C(O)C1 | C10H20O
limonene: CC1=CCC(CC1)C(C)=C | C10H16
camphor: CC1(C)C2CCC1(C)C(=O)C2 | C10H16O
vanillin: COc1cc(C=O)ccc1O | C8H8O3
cinnamaldehyde: O=C/C=C/c1ccccc1 | C9H8O
eugenol: COc1cc(CC=C)ccc1O | C10H12O2
thymol: Cc1ccc(C(C)C)c(O)c1 | C10H14O
capsaicin: COc1cc(CNC(=O)CCCC/C=C/C(C)C)ccc1O | C18H27NO3
aspartame: COC(=O)C(Cc1ccccc1)NC(=O)C(N)CC(=O)O | C14H18N2O5
saccharin: O=C1NS(=O)(=O)c2ccccc12 | C7H5NO3S
ddt: ClC(Cl)(Cl)C(c1ccc(Cl)cc1)c1ccc(Cl)cc1 | C14H9Cl5
bisphenol a: CC(C)(c1ccc(O)cc1)c1ccc(O)cc1 | C15H16O2
terephthalic acid: OC(=O)c1ccc(cc1)C(=O)O | C8H6O4
vinyl chloride: C=CCl | C2H3Cl
tetrafluoroethylene: FC(F)=C(F)F | C2F4
acrylonitrile: C=CC#N | C3H3N
acetonitrile: CC#N | C2H3N
acetamide: CC(N)=O | C2H5NO
acetophenone, phenylethanone: CC(=O)c1ccccc1 | C8H8O
acetic anhydride: CC(=O)OC(C)=O | C4H6O3
acetyl chloride: CC(=O)Cl | C2H3ClO
dimethyl sulfoxide, dmso: CS(C)=O | C2H6OS
dimethylformamide, dmf: CN(C)C=O | C3H7NO
sodium acetate, sodium ethanoate: CC(=O)[O-].[Na+] | C2H3NaO2
quinone, benzoquinone: O=C1C=CC(=O)C=C1 | C6H4O2
hydroquinone: Oc1ccc(O)cc1 | C6H6O2
norbornane: C1CC2CCC1C2 | C7H12
cubane: C12C3C4C1C5C2C3C45 | C8H8
water: O | H2O
methane: C | CH4
ammonia: N | H3N
carbon dioxide: O=C=O | CO2
hydrogen chloride, hydrochloric acid: Cl | ClH
hydrogen bromide: Br | BrH
hydrogen cyanide: C#N | CHN
hydrogen: [H][H] | H2
oxygen: O=O | O2
chlorine: ClCl | Cl2
bromine: BrBr | Br2
sodium hydroxide: [Na+].[OH-] | HNaO
`;
export const MOL = {}, MOLF = {};
for (const r of T.split('\n')) { const m = /^([^:]+): (\S+) \| (\S+)$/.exec(r.trim()); if (m) m[1].split(', ').forEach(n => { MOL[n] = m[2]; MOLF[n] = m[3]; }); }
/* too plain to turn a passing word into a drawing: only drawn when the block is asked for by name */
const PLAIN = new Set(['water', 'methane', 'ammonia', 'carbon dioxide', 'hydrogen', 'oxygen', 'chlorine', 'bromine', 'hydrogen chloride', 'hydrogen bromide', 'hydrochloric acid', 'sodium hydroxide', 'hydrogen cyanide']);

const STEM = { meth: 1, eth: 2, prop: 3, but: 4, pent: 5, hex: 6, hept: 7, oct: 8, non: 9, dec: 10, undec: 11, dodec: 12, tridec: 13, tetradec: 14, pentadec: 15, hexadec: 16, heptadec: 17, octadec: 18, eicos: 20, icos: 20 }, ST = Object.keys(STEM).sort((a, b) => b.length - a.length).join('|'), MUL = { di: 2, tri: 3, tetra: 4, penta: 5, hexa: 6 }, ML = 'di|tri|tetra|penta|hexa', LOC = '\\d+(?:,\\d+)*';
const SUB = { fluoro: 'F', chloro: 'Cl', bromo: 'Br', iodo: 'I', hydroxy: 'O', amino: 'N', nitro: '[N+](=O)[O-]', cyano: 'C#N', methoxy: 'OC', ethoxy: 'OCC', phenyl: 'c9ccccc9', isopropyl: 'C(C)C', 'propan-2-yl': 'C(C)C', isobutyl: 'CC(C)C', 'sec-butyl': 'C(C)CC', 'tert-butyl': 'C(C)(C)C', 'tertbutyl': 'C(C)(C)C', vinyl: 'C=C', oxo: '=O', cyclopropyl: 'C9CC9', cyclopentyl: 'C9CCCC9', cyclohexyl: 'C9CCCCC9', benzyl: 'Cc9ccccc9' };
for (const s in STEM) SUB[s + 'yl'] = 'C'.repeat(STEM[s]);
const SB = Object.keys(SUB).sort((a, b) => b.length - a.length).join('|');
const PRE = new RegExp(`^(?:(${LOC})-?)?(${ML})?(${SB})-?`), CORE = new RegExp(`^(?:(${LOC})-)?(cyclo)?(${ST})(?:a?(?:-(${LOC})-)?(di|tri)?(en|yn)|an)(?:e?(?:-(${LOC})-)?(di|tri)?(ol|al|one|oic acid|amine|amide|nitrile|oyl chloride|oate)|e)?$`);
const uns = (s, o = {}) => { // try the shortest set of prefixes that leaves a parent
  for (let cut = s, L = []; ;) { const r = parent(cut, L, o); if (r) return r; const m = PRE.exec(cut); if (!m || m[0].length >= cut.length) return null; const n = MUL[m[2]] || 1, at = m[1] ? m[1].split(',').map(Number) : null; if (at && at.length !== n) return null; L = [...L, [at, SUB[m[3]], n]]; cut = cut.slice(m[0].length); } };
const RING = { benzene: ['', 0], phenol: ['O', 1], aniline: ['N', 1], toluene: ['C', 1], 'benzoic acid': ['C(=O)O', 1], benzaldehyde: ['C=O', 1], styrene: ['C=C', 1], anisole: ['OC', 1] };
function parent(s, L, o) {
  const put = {}, add = (i, g) => { (put[i] = put[i] || []).push(g); };
  if (Object.hasOwn(RING, s) && !o.acid) { const [g, one] = RING[s]; if (one) add(1, g); const single = L.reduce((t, l) => t + l[2], 0) === 1; for (const [at, q, n] of L) { if (!at) { if (n === 6 && !one) { for (let i = 1; i <= 6; i++) add(i, q); continue; } if (!single || one) return null; add(1, q); } else for (const i of at) { if (i < 1 || i > 6 || put[i] || q[0] === '=') return null; add(i, q); } } return 'c1' + (put[1] ? `(${put[1][0]})` : '') + [2, 3, 4, 5].map(i => 'c' + (put[i] ? `(${put[i][0]})` : '')).join('') + 'c1' + (put[6] ? put[6][0] : ''); }
  const m = CORE.exec(s); if (!m) return null; const [, l0, cy, st, lu, mu, un, ls, ms, sf] = m, n = STEM[st]; if (cy && n < 3 || !un && !/an/.test(s) || (sf === 'oate') !== !!o.acid) return null; if (!sf && !/(?:ane|ene|yne|en|yn)$/.test(s)) return null; if (!sf && /(?:en|yn)$/.test(s)) return null;
  const places = (t, k) => (t ? (t.split(',').length === k ? t.split(',').map(Number) : null) : k === 1 ? [1] : null), dbl = {}; let front = l0;
  if (un) { const k = MUL[mu] || 1; if (n < 2) return null; const p = places(lu || (sf && ls ? null : front), k); if (!p) return null; if (!lu && front && !(sf && ls)) front = null; for (const i of p) { if (i < 1 || i > (cy ? n : n - 1) || dbl[i]) return null; dbl[i] = un === 'en' ? '=' : '#'; } }
  if (sf) { const k = MUL[ms] || 1; if (/^(al|oic acid|amide|nitrile|oyl chloride|oate)$/.test(sf)) { if (cy || ls || k > 2 || k > n) return null; const e = { al: ['=O'], 'oic acid': ['=O', 'O'], amide: ['=O', 'N'], nitrile: ['#N'], 'oyl chloride': ['=O', 'Cl'], oate: ['=O', 'O' + (o.acid || '')] }[sf]; if (k > 1 && !/^(al|oic acid)$/.test(sf)) return null; for (const i of k > 1 ? [1, n] : [1]) e.forEach(g => add(i, g)); } else { const p = places(ls || front, k); if (!p) return null; if (!ls) front = null; if (sf === 'one' && !ls && !l0) { if (n === 3 || n === 4) p[0] = 2; else if (!cy) return null; } for (const i of p) add(i, { ol: 'O', one: '=O', amine: 'N' }[sf]); } }
  if (front) return null; for (const [at, q, k] of L) { if (!at) { if (k > 1 && n > 1 && !(n === 2 && k === 6)) return null; if (n > 3 && !cy) return null; if (n === 2 && k === 6) { for (const i of [1, 1, 1, 2, 2, 2]) add(i, q); continue; } for (let i = 0; i < k; i++) add(sf && n > 1 ? 2 : n === 3 && !sf && /^C/.test(q) ? 2 : 1, q); } else for (const i of at) add(i, q); }
  for (const i in put) if (i < 1 || i > n) return null; let out = ''; for (let i = 1; i <= n; i++) { const b = (put[i] || []).map(q => `(${q})`).join(''); out += 'C' + (cy && i === 1 ? (dbl[n] || '') + '1' : cy && i === n ? '1' : '') + b + (i < n ? dbl[i] || '' : ''); } return out;
}
export function named(raw) {
  const s = String(raw).toLowerCase().replace(/[‐‑–]/g, '-').replace(/\s*,\s*(?=\d)/g, ',').replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ').trim(); if (!s || s.length > 90) return null; const nice = s.replace(/-/g, ' '); if (Object.hasOwn(MOL, s)) return MOL[s]; if (Object.hasOwn(MOL, nice)) return MOL[nice];
  const ct = /^\(?(cis|trans|e|z)\)?-(.+)$/.exec(s); if (ct) { const q = uns(ct[2]), m = q && /^((?:C|\((?:C|F|Cl|Br|I)\))+)C(=)C((?:C|\((?:C|F|Cl|Br|I)\))+)$/.exec(q); return m && !/\(/.test(q) ? good(`${m[1]}/C=C${/^(cis|z)$/.test(ct[1]) ? '\\' : '/'}${m[3]}`) : null; }
  const es = /^(\S+yl) (\S+(?:oate|acetate|formate|benzoate))$/.exec(s); if (es) { const a = SUB[es[1]] || null; if (!a) return null; if (/^(acetate|formate|benzoate)$/.test(es[2])) return good({ acetate: 'CC(=O)O', formate: 'C(=O)O', benzoate: 'c8ccccc8C(=O)O' }[es[2]] + a); return good(uns(es[2], { acid: a })); }
  const am = new RegExp(`^(di|tri)?(${SB})amine$`).exec(s); if (am && /yl$/.test(am[2])) return good('N' + `(${SUB[am[2]]})`.repeat((MUL[am[1]] || 1) - 1) + SUB[am[2]]);
  const al = new RegExp(`^(${SB}) (alcohol|chloride|bromide|iodide|fluoride|cyanide)$`).exec(s); if (al && /yl$/.test(al[1])) return good(SUB[al[1]].replace(/^/, '') && { alcohol: 'O', chloride: 'Cl', bromide: 'Br', iodide: 'I', fluoride: 'F', cyanide: 'N#C' }[al[2]] + SUB[al[1]]);
  return good(uns(s));
}
const good = q => (q && smiles(q) ? q : null);
/* a whole line that is surely a molecule's name */
export const molName = l => { const s = String(l).trim(), k = s.toLowerCase().replace(/^(?:the )?(?:structure|skeletal formula|structural formula|molecule|formula|draw) (?:of )?/, ''); return k.length > 3 && k.length < 70 && !PLAIN.has(k) && named(k) ? k : null; };
