/* Plain words in, a proper scene line out. A small model (or a tired person) writes "bubble sort 5 2 8 1", "logic gate and",
   "percent 35", "hash table"; each becomes the line the engine draws best. Nothing here guesses: a line that fits no rule is left alone. */
import { ALIAS, SCENES } from './kit.js';
const N = '-?\\d+(?:\\.\\d+)?', nums = s => (s.replace(/[−–](?=\d)/g, '-').match(/-?\d+(?:\.\d+)?/g) || []).map(Number), pairs = s => [...s.matchAll(/[(\[<]\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*[)\]>]/g)].map(m => `(${m[1]},${m[2]})`), trip = s => [...s.matchAll(/[(\[<]\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*[)\]>]/g)].map(m => `(${m[1]},${m[2]},${m[3]})`);
const listed = s => { const n = nums(s); return n.length > 1 ? n.join(' ') : ''; }, sorted = s => nums(s).sort((a, b) => a - b).join(' ');
const J = (l, ...beats) => ({ l, beats });
const each = (s, f) => s.split(/[\s,;]+/).filter(z => /^\w+$/.test(z) && !/^(?:and|then)$/i.test(z)).map(f).join('; '), rows = s => (/;|\|/.test(s) || !/^\s*\[/.test(s) ? s.trim() : s.replace(/^\s*\[|\]\s*$/g, '').replace(/\]\s*,\s*\[/g, '; ').replace(/[[\],]/g, ' ').trim());
const RULES = [
  [/^tangent(?: line)?(?: to| of)?\s+(?:the curve\s+)?(?:y\s*=\s*)?(.*x.*?)\s+(?:at|when|where)\s+(?:x\s*=\s*)?(-?[\d.]+)$/i, m => 'tangent ' + m[1] + '; at ' + m[2]],
  [/^(?:solve\s+)?(?:simultaneous|system of|linear system|two)\s*(?:linear\s+)?(?:equations?)?\s*:?\s+(.*[xy].*=.*?)\s*(?:,|;|\band\b)\s*(.*[xy].*=.*)$/i, m => J('implicit ' + m[1] + '; ' + m[2], 'meet')],
  [/^(?:matri(?:x|ces)|matmul|multiply matri(?:x|ces)|matrix multiplication|matrix product)\s+(.*\d\s*[\];]?)\s*(?:times|x|×|\*|by|and)\s*(\[?\s*-?\d.*)$/i, m => (/[;\[]/.test(m[1]) ? 'matmul ' + rows(m[1]) + ' x ' + rows(m[2]) : null)],
  [/^vectors?\s+(\([^)]*\))\s*(?:and|,|\+)\s*(\([^)]*\))\s*(?:added|added together|sum|addition)?$/i, m => (pairs(m[0]).length === 2 ? J('vectors a ' + m[1] + '; b ' + m[2], ...(/add|sum|\+/i.test(m[0]) ? ['sum'] : [])) : null)],
  [/^(?:mod|modulo|modular|clock|remainder)(?: arithmetic)?(?: of)?\s+(\d+)\s*(?:mod(?:ulo)?|%|divided by)\s*(\d+)$|^(\d+)\s+mod(?:ulo)?\s+(\d+)$/i, m => { const a = +(m[1] ?? m[3]), n = +(m[2] ?? m[4]); return n > 1 && n < 25 ? 'mod ' + n + ': 0 + ' + a : null; }],
  [/^(?:(?:two|three|\d) )?resistors?\s+in\s+(series|parallel)\b(.*)$/i, m => { const v = /([\d.]+)\s*v(?:olts?)?\b/i.exec(m[2]), q = nums(m[2].replace(v ? v[0] : '\u0000', '')).filter(z => z > 0), L = q.length > 1 ? q : [4, 8]; return 'circuit ' + (v ? v[1] : 12) + ' V; ' + L.map(z => z + ' ohm').join('; ') + (/par/i.test(m[1]) ? ' parallel' : ''); }],
  [/^(?:block|box|object|body|forces|mass)\s+(?:on|down)\s+(?:an? )?(?:([\d.]+)[ -]?(?:degrees?|°)\s+)?(?:slope|incline|ramp|inclined plane|hill)(.*)$/i, m => J('incline ' + (m[1] || nums(m[2])[0] || 30) + ' friction 0.2', 'components')],
  [/^(?:free[ -]?body(?: diagram)?|forces)\s+(?:(?:of|for|on)\s+)?(?:an? )?(box|block|book|cup|mass|object)\s+(?:(?:resting|sitting|at rest)\s+)?on\s+(?:an? |the )?(?:table|floor|ground|desk|shelf)$/i, m => J('forces ' + m[1][0].toUpperCase() + m[1].slice(1) + ': weight 20 down; normal 20 up', 'net')],
  [/^electric field(?: lines)?(?: of| between| around)?\s+(?:two|a pair of)\s+(like|equal|same|positive|opposite|unlike)?\s*(?:point )?charges$/i, m => (/like|equal|same|positive/i.test(m[1] || '') && !/un/i.test(m[1]) ? 'twocharges 1 1' : 'twocharges 1 -1')],
  [/^linear search\s+(-?[\d.]+)\s+in\s+(.*)$/i, m => 'search ' + m[1] + ' in ' + m[2] + ' linear'], [/^linear search\s*$/i, () => 'search 7 in 3 9 4 7 1 6 linear'],
  [/^(?:binary search tree|bst|binary tree)\s+(?:insert(?:ing)?|add|of|with|from)?\s*(-?\d.*)$/i, m => (nums(m[1]).length > 1 ? 'bintree ' + nums(m[1]).join(' ') : null)],
  [/^queue\s+(?:enqueue|add|join|push)\s+(\w+(?:[\s,]+(?!join|leave|dequeue)\w+)+)$/i, m => 'queue ' + each(m[1], z => 'join ' + z)], [/^stack\s+push\s+(\w+(?:[\s,]+(?!push|pop)\w+)+)$/i, m => 'stack ' + each(m[1], z => 'push ' + z)],
  [/^(?:stack overflow|infinite recursion|call stack)\b(?!.*\d).*$/i, () => 'recursion fact(4)'],
  [/^(?:array|list)\s+(?:of\s+|with\s+)?([\d.\s,;-]*\d.*)$/i, m => (nums(m[1]).length > 1 && !/[a-z]{3}/i.test(m[1].replace(/index|at/gi, '')) ? 'arrayboxes ' + m[1] : null)],
  [/^(?:convert|write|show|change)?\s*(\d+)\s+(?:to|in|into|as)\s+binary$|^(?:binary (?:of|for)|decimal to binary)\s+(\d+)$/i, m => 'binary ' + (m[1] || m[2])],
  [/^(?:convert|write|show|change)?\s*(?:binary\s+)?([01]{3,})\s+(?:to|in|into|as)\s+decimal$/i, m => 'binary ' + parseInt(m[1], 2)],
  [/^(?:dynamic programming|memoi[sz]ation|tabulation|dp)\s+(?:for\s+|of\s+)?fib\w*(?:\s+numbers?)?\s*(\d*)$|^fibonacci\s+(?:with\s+|by\s+|using\s+)?(?:dynamic programming|dp|memoi[sz]ation)$/i, m => 'fibtable ' + (m[1] || 8)],
  [/^(?:finite automaton|finite automata|dfa|automaton|finite state automaton)\s*(?:for|with|accepting)?\s*(?:an? )?(even|odd)?\s*(?:number of\s*)?(0|1|zero|one)?'?s?\s*$/i, m => { const k = /1|one/i.test(m[2] || '') ? 1 : 0, o = 1 - k; return 'dfa even ' + k + ' odd; odd ' + k + ' even; even ' + o + ' even; odd ' + o + ' odd; accept ' + (m[1] || 'even').toLowerCase() + '; run ' + [k, o, k, k, k].join(''); }],
  [/^(?:transformer(?:'s)?|self|multi[ -]?head)?[ -]?attention(?: mechanism| head)?\s*$/i, () => 'attention The animal was tired so it slept; it -> animal 0.7, tired 0.2'],
  [/^(?:object|objects|instance)\s+(?:with|of|from|and)\s+(?:an? |the )?class(?:es)?\s*(\w*)$|^class(?:es)? and objects?$/i, m => { const c = m[1] || 'Dog', C = c[0].toUpperCase() + c.slice(1); return 'tree Class ' + C + ': ' + C + ' 1; ' + C + ' 2; ' + C + ' 3'; }],
  // sums
  [/^(?:numberline|number line)\s+(.*\d\s*[+−–]\s*\(?-?\d.*|.*\d\s+-\s*\d.*)$/i, m => (/to|;/.test(m[1]) ? null : `hops ${m[1]}`)],
  [/^(?:count(?:ing)?|skip count(?:ing)?)\s+(?:in|by)\s+(\d+)s?(.*)$/i, m => `hops by ${m[1]}${m[2] || ' from 0'}`],
  [/^(?:percent|percentage|per cent)\s+(\d+(?:\.\d+)?)\s*%?\s*$/i, m => `dots ${Math.round(+m[1])} of 100`],
  [new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(?:%|percent|per cent)(?:\\s+(?:of|are|is)\\b.*)?$`, 'i'), m => `dots ${Math.round(+m[1])} of 100`],
  [/^(?:long|column|written|short)?\s*(?:division|multiplication|addition|subtraction|multiply|multiplying|divide|dividing|add|adding|subtract|subtracting)\s+(\d[\d,]*)\s*(\S+|divided by)\s*(\d[\d,]*)$/i, m => { const w = m[0].toLowerCase(), o = /[+\-−–×x*÷/:]/.test(m[2]) && m[2].length < 2 ? m[2] : /div/.test(w) ? '÷' : /mult/.test(w) ? '×' : /subt/.test(w) ? '-' : '+'; return `column ${m[1]} ${o} ${m[3]}`; }],
  [/^(?:prime numbers?|primes?)\b(.*)$/i, m => (/factor/i.test(m[1]) ? null : /^\s*(\d.*|up to.*|from.*|below.*|under.*)?$/i.test(m[1]) ? `sieve ${Math.max(0, ...nums(m[1])) || 50}` : null)],
  [/^(?:prime )?factor(?:s|i[sz]e|i[sz]ation)?(?: tree)?(?: of)?\s+(\d+)$/i, m => `factortree ${m[1]}`],
  [/^(?:sequence|pattern|number pattern|progression)\s+(.*)$/i, m => (listed(m[1]) && !/[a-z>]/i.test(m[1]) ? `terms ${m[1]}` : /n/.test(m[1]) && /[\d^/(]/.test(m[1]) && !/->|[a-z]{3}/i.test(m[1].replace(/sqrt|sin|cos/g, '')) ? `series sequence ${m[1]}` : null)],
  // shapes
  [/^(?:area|perimeter)(?: of)?(?: an?)?\s+(?:rectangle|square)\b(.*)$/i, m => `rectangle ${m[1] || '4 by 3'}`],
  [/^(?:square)\s+(?:side\s+)?(\d+(?:\.\d+)?)$/i, m => `rectangle ${m[1]} by ${m[1]}`],
  [/^(?:area)(?: of)?(?: an?)?\s+(triangle|circle|polygon)\b(.*)$/i, m => `${m[1].toLowerCase()} ${m[1].toLowerCase() === 'circle' && !/radius|r\b/i.test(m[2]) ? 'radius ' + (nums(m[2])[0] || 3) : m[2] || '3 4 5'}`],
  [/^(?:volume|surface area|surface)(?: of)?(?: an?)?\s+(cylinder|cone|sphere|cube|cuboid|box|pyramid|prism|torus)\b(.*)$/i, m => (/prism|torus/i.test(m[1]) ? null : `volumeof ${m[1].toLowerCase()} ${m[2]}`)],
  [/^(cylinder|cone|sphere|cube|cuboid|pyramid(?!.*(?:;|grow|stable|steady|age?ing|old|shrink)))\b(.*)$/i, m => `volumeof ${m[1].toLowerCase()} ${m[2]}`],
  [/^(?:pythagoras|pythagorean)(?:'s?)?(?: theorem)?\b(.*)$/i, m => J(`triangle ${/\d/.test(m[1]) ? m[1] : '3 4 5'}`, 'squares')],
  [/^stack\s*(?:data structure)?$/i, () => 'stack push A; push B; push C; pop'],
  [/^(?:roll(?:ing)? )?(?:(one|a|two|1|2) )?(?:dice|die)\b(.*)$/i, m => `dice ${/one|^a$|1/i.test(m[1] || '') || (/^\S*\s*die\b/i.test(m[0]) && !m[1]) ? 1 : ''} ${m[2]}`],
  [/^(?:right|acute|obtuse|reflex|straight)\s+angle$/i, m => `angle ${{ r: 90, a: 50, o: 125, s: 180 }[m[0][0].toLowerCase()] && /reflex/i.test(m[0]) ? 250 : { r: 90, a: 50, o: 125, s: 180 }[m[0][0].toLowerCase()]}`],
  // algebra and calculus
  [/^(?:quadratic|parabola|roots(?: of)?|zeros(?: of)?)\s+(?:equation|function)?\s*(?:y\s*=\s*)?([^=]*x[^=]*?)(?:\s*=\s*0)?$/i, m => J(`graph y=${m[1]}`, 'roots')],
  [new RegExp(`^(?:straight )?line\\s+(?:with )?(?:slope|gradient)\\s*(?:=|of)?\\s*(${N})(?:.*?(?:intercept|crossing|c)\\s*(?:=|of|at)?\\s*(${N}))?$`, 'i'), m => { const c = +(m[2] || 0); return `graph y=${m[1]}x${c ? (c < 0 ? '-' : '+') + Math.abs(c) : ''}`; }],
  [/^(?:derivative|slope|gradient)(?: of)?\s+(.*x.*?)\s+(?:at|when|where)\s+(?:x\s*=\s*)?(-?[\d.]+)$/i, m => `tangent ${m[1]}; at ${m[2]}`],
  [/^(?:definite )?integral(?: of)?\s+(.*x.*?)\s+from\s+(\S+)\s+to\s+(\S+)$/i, m => `area ${m[1].replace(/\s*dx$/, '')}; ${m[2]} to ${m[3]}`],
  [/^limit(?: of)?\s+(.*x.*?)\s+(?:at|as x\s*(?:->|→|goes to|approaches|tends to))\s*(-?[\d.]+)$/i, m => `limit ${m[1]}; at ${m[2]}`],
  [/^taylor(?: series| polynomial)?(?: of| for)?\s+(\S.*)$/i, m => `taylor ${m[1]}`],
  // vectors
  [/^(?:vectors?|vector addition|adding vectors|vector sum|vector subtraction)\s+(.*\).*\(.*)$/i, m => { const p = pairs(m[1]); return p.length === 2 && !/[a-z]\s*\(/i.test(m[1]) ? J(`vectors a ${p[0]}; b ${p[1]}`, ...(/\)\s*[-−–]\s*\(/.test(m[1]) ? ['difference'] : /\+|and|,\s*\(/.test(m[0]) || /add|sum/i.test(m[0]) ? ['sum'] : [])) : null; }],
  [/^(?:vector addition|adding vectors|vector sum)$/i, () => J('vectors a (3,1); b (1,2)', 'sum')],
  [/^(?:dot|scalar|inner) product\b(.*)$/i, m => { const p = pairs(m[1]); return J(`vectors a ${p[0] || '(3,1)'}; b ${p[1] || '(1,2)'}`, 'projection', 'dot'); }],
  [/^(?:cross|vector) product\b(.*)$/i, m => { const p = trip(m[1]); return J(`space a ${p[0] || '(2,0,0)'}; b ${p[1] || '(1,2,0)'}`, 'cross'); }],
  // chance and data
  [/^(?:probability|chance) tree\s*$|^(?:coin (?:flip|toss)(?:es|s)?|flip(?:ping)? coins?|toss(?:ing)? coins?)\s*(\d)?$/i, m => `chance coin ${m[1] || 2}`],
  [/^(?:probability|chance) tree\s+(\S.*)$/i, m => `chance ${m[1]}`],
  [/^(?:histogram|frequency)\b(.*[A-Za-z].*)$/i, m => (/[A-Za-z]{2,}.*\d.*;/.test(m[1]) ? `bars ${m[1]}` : null)],
  [/^ratio\s+(\d+\s+(?:in|of|out of)\s+\d+.*)$/i, m => `dots ${m[1]}`],
  [/^fraction\s+(\d+\s+of\s+\d+.*)$/i, m => `dots ${m[1]}`],
  [/^(?:box plot|box and whisker(?: plot)?)\s+([\d\s,.-]+)$/i, m => `boxplot ${m[1]}`],
  // forces and motion
  [/^(?:free[ -]?body(?: diagram)?|forces)(?: of| for)?\s*(?:an? )?(?:block|box|object)?\s*(?:on|down)\s+(?:an? )?(?:slope|incline|ramp|inclined plane)(.*)$/i, m => J(`incline ${nums(m[1])[0] || 30} friction 0.2`, 'components')],
  [/^free[ -]?body(?: diagram)?\s*$/i, () => J('forces Box: weight 20 down; normal 20 up; push 15 right; friction 5 left', 'net')],
  [/^(?:the )?(?:law of (?:the )?)?levers?(?: principle| law)?\s*$/i, () => 'lever load 300 N at 1; effort 100 N at 3'],
  [/^friction(?: force)?\s*$/i, () => 'incline 20 friction 0.5'],
  [/^inclined? plane\b(.*)$/i, m => `incline ${m[1]}`],
  [/^(?:newton'?s? )?second law(?: of motion)?\b(.*)$|^newton'?s? (?:2nd|second) law(?: of motion)?\b(.*)$/i, m => `secondlaw ${m[1] || m[2] || ''}`],
  [/^(?:gravity|gravitational (?:force|attraction)|gravitation)(?: between)?\s+([a-z]+)(?:\s+and\s+|\s*[;,]\s*|\s+)([a-z]+)$/i, m => (/^(of|on|in|is|the|pulls|well|assist)$/i.test(m[1]) ? null : `gravitation ${m[1]}; ${m[2]}`)],
  [/^gravity\s*$|^gravitational force\s*$/i, () => 'gravitation Earth; Moon'],
  [/^(?:velocity|speed)[ -]time(?: graph)?\b(.*)$|^(?:constant|uniform)? ?acceleration\s*$/i, m => `motion ${m[1] || ''}`],
  [/^(?:elastic|inelastic) collisions?\b(.*)$|^collisions?\s+(elastic|inelastic)$/i, m => `collision 2 kg at 3; 1 kg at -1${/inelastic/i.test(m[0]) ? '; stick' : ''}`],
  // waves, light, electricity
  [/^sound waves?\b.*$/i, () => 'wave sound'], [/^standing waves?\s*(\d*)$/i, m => `standingwave ${m[1] || 4}`],
  [/^(?:convex|converging|concave|diverging) lens\b(.*)$|^lens\s+(convex|concave|converging|diverging)\b(.*)$/i, m => { const r = m[1] ?? m[3] ?? '', f = /\bf(?:ocus|ocal length)?\s*=?\s*(-?[\d.]+)/i.exec(r), o = /\b(?:object|o|u)\s*(?:at|=)?\s*([\d.]+)/i.exec(r), d = /concave|diverging/i.test(m[0]); return `lens focus ${d ? '-' : ''}${f ? Math.abs(+f[1]) : 10} object ${o ? o[1] : 25}`; }],
  [/^electric field\b(.*)$/i, m => { const s = m[1].replace(/[−–]/g, '-').match(/[+-]/g) || []; return s.length > 1 ? `field ${s[0]} at (-2,0); ${s[1]} at (2,0)` : `field ${s[0] || '+'}`; }],
  [/^dipole\s*$/i, () => 'field + at (-2,0); - at (2,0)'],
  [/^(?:bar )?magnets?(?:ic field)?\s*$|^magnetic field(?: of a magnet)?\s*$/i, () => 'field magnet'],
  [/^(?:circuit\s+(series|parallel)|(series|parallel)\s+circuits?)\b(.*)$/i, m => { const r = m[3], v = /([\d.]+)\s*v(?:olts?)?\b/i.exec(r), q = nums(r.replace(v ? v[0] : '\u0000', '')).filter(z => z > 0), p = /parallel/i.test(m[0]), L = q.length > 1 ? q : p ? [4, 8] : q.length ? [q[0], q[0]] : [4, 8]; return `circuit ${v ? v[1] : 12} V; ${L.map((z, i) => `${z} ohm${p && i ? ' parallel' : ''}`).join('; ')}`; }],
  [/^ohm'?s law\b(.*)$/i, m => `circuit ${/\d/.test(m[1]) ? m[1] : '12 V; 4 ohm'}`],
  [/^transformers?\s*$/i, () => ({ plate: 'step-down transformer' })], [/^electromagnets?\s*$/i, () => ({ plate: 'solenoid' })],
  [/^bohr(?:'s)?(?: atom| model)?(?: of)?(?: atom)?\s*([a-z]*)$/i, m => `atom ${m[1] || 'hydrogen'}`],
  [/^heat (?:transfer|flow|conduction)\s*$/i, () => 'conduction 100 20'], [/^carnot(?: engine| cycle)?\b(.*)$/i, m => `carnot ${m[1]}`],
  [/^radioactive decay\s*$/i, () => 'decay 5730 years; 100 atoms'], [/^nuclear (fission|fusion)\s*$/i, m => `fission ${/fus/i.test(m[1]) ? 'fusion' : ''}`],
  [/^(?:water|fluid|liquid) pressure\b.*$|^pressure (?:in|with|and|at|under) (?:an? )?(?:fluids?|liquids?|water|depth)\b.*$/i, () => 'depthpressure'],
  // computing
  [/^logic gates?\s*(.*)$/i, m => { const r = m[1].trim(), g = /^(nand|nor|xor|xnor|and|or|not)$/i.exec(r); if (!r) return 'gates (A and B) or not C'; if (!g) return `gates ${r}`; const w = g[1].toLowerCase(); return `gates ${{ not: 'not A', nand: 'not (A and B)', nor: 'not (A or B)', xnor: 'not (A xor B)' }[w] || `A ${w} B`}`; }],
  [/^(and|or|not|xor|nand|nor|xnor) gate\s*$/i, m => `gates ${{ not: 'not A', nand: 'not (A and B)', nor: 'not (A or B)', xnor: 'not (A xor B)' }[m[1].toLowerCase()] || `A ${m[1].toLowerCase()} B`}`],
  [/^truth tables?\s*(?:for|of)?\s*(.*)$/i, m => `truth ${m[1].trim() ? m[1].replace(/\b([a-z])\b/g, z => z.toUpperCase()) : 'P and (Q or not P)'}`],
  [/^half adder\s*$/i, () => 'table A, B, Sum, Carry; 0, 0, 0, 0; 0, 1, 1, 0; 1, 0, 1, 0; 1, 1, 0, 1'],
  [/^(?:binary|linear) search\b(.*)$/i, m => { const s = /(-?\d+)\s+in\s+(.*)/i.exec(m[1]); return `search ${s ? `${s[1]} in ${sorted(s[2])}` : '23 in 2 5 8 12 16 23 38 56 72'}`; }],
  [/^(bubble|insertion|selection|quick) ?sort\b(.*)$/i, m => `sort ${listed(m[2]) || '5 2 8 1 9 3'} ${m[1].toLowerCase()}`],
  [/^merge ?sort\b(.*)$/i, m => `mergesort ${m[1]}`],
  [/^sort(?:ing)?\b(.*?)\b(?:with|by|using)\s+(bubble|insertion|selection|quick|merge)(?: sort)?$/i, m => (/merge/i.test(m[2]) ? `mergesort ${m[1]}` : `sort ${listed(m[1]) || '5 2 8 1 9 3'} ${m[2].toLowerCase()}`)],
  [/^(?:binary(?: search)? tree|bst)\b(.*)$/i, m => `bintree ${listed(m[1]) || '8 3 10 1 6 14'}`],
  [/^(?:graph|network)\s+((?:[A-Za-z0-9]{1,8}\s*(?:-|–|—)\s*[A-Za-z0-9]{1,8}\s*[,;]?\s*){2,}(?:;?\s*(?:bfs|dfs).*)?)$/i, m => (/[=^()]/.test(m[1]) ? null : `nodes ${m[1]}`)],
  [/^(bfs|dfs|breadth[ -]first(?: search)?|depth[ -]first(?: search)?)\b(.*)$/i, m => `nodes ${/-|–/.test(m[2]) ? m[2].replace(/^\s*(?:on|of)\s+/i, '') : 'A-B, A-C, B-D, B-E, C-F, E-F'}; ${/^b/i.test(m[1]) ? 'bfs' : 'dfs'} ${/-|–/.test(m[2]) ? '' : (/\b([A-F])\b/i.exec(m[2]) || [, 'A'])[1].toUpperCase()}`],
  [/^recursion\s+factorial\s*(\d+)?.*$|^factorial recursion\s*(\d+)?$/i, m => `recursion fact(${Math.min(8, +(m[1] || m[2] || 4))})`],
  [/^pointers?\s*$/i, () => 'memory x 5; p -> x'],
  [/^(?:http(?:s)?(?: request| response)?|api(?: call| request)?|rest api|client[ -]server|web request)\s*$/i, () => 'exchange Browser -> Server: request; Server -> Browser: reply'],
  [/^(?:tcp|three[ -]way) handshake\s*$/i, () => 'exchange Client -> Server: SYN; Server -> Client: SYN-ACK; Client -> Server: ACK'],
  [/^if(?:[ -]else)?(?: statement)?\s*$/i, () => 'decisiontree Raining? > yes: Take umbrella | no: Leave it'],
  [/^(?:for )?loop\s+(?:from\s+)?(-?\d+)\s*(?:to|\.\.)\s*(-?\d+)$/i, m => `code for i in range(${m[1]}, ${+m[2] + 1}): |   print(i)`],
  [/^(?:for |while )?loops?\s*$/i, () => 'code total = 0 | for n in [3, 5, 2]: |   total = total + n | print(total)'],
  [/^(?:(?:uml )?class (?:diagram|hierarchy)s?|uml(?: diagram)?|inheritance)\s*$/i, () => 'classes Animal: name, age, speak(); Dog < Animal: breed, fetch(); Cat < Animal: colour, purr()'],
  [/^(?:database|sql|relational)(?: table)?\s*$/i, () => 'table id, name, city; 1, Ana, Lima; 2, Ben, Cairo; 3, Cy, Oslo'],
  [/^flow ?charts?\s*$/i, () => 'flow Start -> Read input -> Work it out -> Show answer'],
  [/^(?:regex|regular expression)\s*$/i, () => 'dfa even a odd; odd a even; even b even; odd b odd; accept even; run abba'],
  [/^(?:finite )?state machine\b(.*)$/i, m => `machine ${/->/.test(m[1]) ? m[1] : 'Locked -> Unlocked: coin; Unlocked -> Locked: push'}`],
  [/^encryption\s*$/i, () => 'cipher HELLO; shift 3'],
  [/^function(?: machine)?\s*(?:[a-z]\(x\))?\s*$/i, () => 'functionmachine x^2 + 1'],
  [/^function machine\s+(\S.*)$/i, m => `functionmachine ${m[1]}`],
];
/* A scene named with nothing after it still shows what the idea is. Only for ideas with one classic picture: never for content (a flow, a timeline). */
export const DEMO = { graph: 'y=x^2 from -2 to 3', vectors: 'a (3,1); b (1,2)', space: 'a (1,2,3); b (2,1,0)', gates: '(A and B) or not C', truth: 'P and (Q or not P)', sort: '5 2 8 1 9 3 bubble', search: '23 in 2 5 8 12 16 23 38 56 72', bintree: '8 3 10 1 6 14', boxplot: '2 4 5 7 8 9 15', chance: 'coin 2', decisiontree: 'Has fur? > yes: Barks? > yes: Dog; no: Cat | no: Fish', memory: 'x 5; y 7; p -> x', recursion: 'fact(4)', dfa: 'even a odd; odd a even; even b even; odd b odd; accept even; run abba', series: '1/2^n', argand: '2+i; 1+2i', transform: '[2 1; 1 2]', dijkstra: 'A B 4; A C 2; C B 1; B D 5; C D 8; D E 3; from A to E', stack: 'push A; push B; push C; pop', queue: 'join Ana; join Ben; join Cy; leave', cache: '3; A B C A D B A', hashtable: '7: cat, dog, owl, fox, bee', tangent: 'x^2; at 1', epsilon: 'x^2; at 2', riemann: 'x^2; 0 to 2', forces: 'Box: weight 20 down; normal 20 up; push 15 right; friction 5 left', bits: '13', machine: 'Locked -> Unlocked: coin; Unlocked -> Locked: push', markov: 'Sun: Sun .8, Rain .2; Rain: Sun .4, Rain .6', linkedlist: '4 8 15', array: '4 8 15 16', exchange: 'Client -> Server: SYN; Server -> Client: SYN-ACK; Client -> Server: ACK', atom: 'carbon', fraction: '3/4', ratio: '2:3', column: '347 + 185', factortree: '60', terms: '2 4 8 16', rectangle: '4 by 3', taylor: 'sin(x) 7', histogram: '2 3 3 4 4 4 5 5 6', hops: '3 + 4', code: 'total = 0 | for n in [3, 5, 2]: |   total = total + n | print(total)', solid: 'y=sqrt(x) from 0 to 4' };
const FILL = /^(?:\s|[.,:;]|\b(?:the|an?|of|data|structures?|algorithms?|diagrams?|examples?|models?|theorem|law|effect|chart|curve|plot|picture|drawing|simple|basic|method|process|animation|works?|how|it)\b)*$/i;
export const demoOf = (k, raw) => (DEMO[k] && FILL.test(raw || '') ? DEMO[k] : null);

/* the line itself, or null when it is best left as it was written */
export function plain(line) {
  const l = line.trim().replace(/[’‘]/g, "'").replace(/[.:]$/, ''); if (!l || l.length > 160) return null;
  for (const [re, f] of RULES) { const m = re.exec(l); if (!m) continue; const r = f(m); if (!r) continue; return typeof r === 'string' ? { l: r.trim() } : r; }
  // "hash table 7: cat", "tcp handshake": words that only make a name together
  const m = /^([A-Za-z][A-Za-z']*(?:[ -][A-Za-z][A-Za-z']*){1,3})(?=$|[\s:;(,])/.exec(l); if (!m) return null; const W = m[1].split(/[ -]/);
  for (let n = W.length; n > 1; n--) { const k = W.slice(0, n).join('').toLowerCase().replace(/'/g, ''), hit = ALIAS[k]; if (!hit) continue; const head = W.slice(0, n).join(' ').length, rest = l.slice(head).replace(/^\s*[:|-]?\s*/, ''); if (SCENES[hit].plate && rest) continue; if (/^(?:is|are|was|were|has|have|can|will|of the|and the|that|must|may|shows?|means?)\b/i.test(rest)) return null; return { l: `${k} ${rest}`.trim() }; }
  return null;
}
