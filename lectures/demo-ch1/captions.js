/* Each section keeps its captions in sec/<n>.js. */
const NAMES = ["1.1"];
const SECS = await Promise.all(NAMES.map(s => import('./sec/' + s + '.js').then(m => m.default, () => ({ captions: {} }))));
export default Object.assign({}, ...SECS.map(s => s.captions || {}));
