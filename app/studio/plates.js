/* Every plate pack. A pack is plain text in a JS file, so it loads the same way in a browser, in Node and offline. */
import { addPack } from './plate.js';
import hero from './plates/hero.js';
import model from './plates/model.js';
import body from './plates/body.js';
import life from './plates/life.js';
import space from './plates/space.js';
import physlab from './plates/physlab.js';
import chemistry from './plates/chemistry.js';
import computing from './plates/computing.js';
import solids from './plates/solids.js';
import solids2 from './plates/solids2.js';
import mathobj from './plates/mathobj.js';
import machine from './plates/machine.js';
import earthsci from './plates/earthsci.js';
import medicine from './plates/medicine.js'; import history from './plates/history.js'; import structures from './plates/structures.js'; import ecology from './plates/ecology.js'; import animals from './plates/animals.js'; import arts from './plates/arts.js'; import electric from './plates/electric.js'; import society from './plates/society.js'; import engineer from './plates/engineer.js'; import landform from './plates/landform.js'; import computing2 from './plates/computing2.js'; import mathobj2 from './plates/mathobj2.js';
import physlab2 from './plates/physlab2.js'; import space2 from './plates/space2.js'; import everyday from './plates/everyday.js'; import everyday2 from './plates/everyday2.js'; import everyday3 from './plates/everyday3.js'; import everyday4 from './plates/everyday4.js'; import everyday5 from './plates/everyday5.js'; import everyday6 from './plates/everyday6.js'; import everyday7 from './plates/everyday7.js'; import everyday8 from './plates/everyday8.js'; import everyday9 from './plates/everyday9.js'; import flying from './plates/flying.js'; import apparatus from './plates/apparatus.js'; import apparatus2 from './plates/apparatus2.js'; import apparatus3 from './plates/apparatus3.js'; import apparatus4 from './plates/apparatus4.js'; import apparatus5 from './plates/apparatus5.js';
export const PACKS = { hero, solids, solids2, model, body, life, space, physlab, chemistry, computing, mathobj, machine, earthsci, medicine, history, structures, ecology, animals, arts, electric, society, engineer, landform, physlab2, space2, computing2, mathobj2, everyday, everyday2, everyday3, everyday4, everyday5, everyday6, everyday7, everyday8, everyday9, flying, apparatus, apparatus2, apparatus3, apparatus4, apparatus5 }; for (const k in PACKS) addPack(PACKS[k], k);
