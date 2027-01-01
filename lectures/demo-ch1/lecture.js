/* demo-ch1: the running order. The teaching is in sec/<n>.js and blocks/. */
import topics, { SECTIONS as TS } from './topics.js';
const load = async f => { try { return (await import(f)).default; } catch (e) { console.warn(f + ': ' + e.message); return { blocks: [], captions: {} }; } };
const NAMES = ["1.1"];
const SECS = await Promise.all(NAMES.map(s => load('./sec/' + s + '.js')));
NAMES.forEach((s, i) => { const t = SECS[i].topics; if (!t || !t.length) return; topics[s] = t.slice(); TS[s].topics = t.map(name => ({ name })); });
export default {
  id: "demo-ch1",
  title: "Patterns in numbers",
  chapter: "Chapter 1  Patterns in numbers",
  source: "Demo, Chapter 1",
  fps: 60,
  render: { res: 1080 },
  // the free local voice; 'edge', 'eleven' and 'gemini' are the other engines (see README)
  kokoro: { voice: 'af_heart', speed: .92 },
  voice: { engine: 'kokoro', name: 'en-US-AvaMultilingualNeural', rate: '+0%', pitch: '+0Hz' },
  eleven: { voiceId: 'XrExE9yKIg1WjnnlVkGX', name: 'Matilda', model: 'eleven_multilingual_v2', stability: 0.5, similarity: 0.8, style: 0.12 },
  lead: .62, cueLead: .22, gap: .35, maxTail: 1, tail: .35,
  topics,
  // a section with no boards yet is left out
  blocks: ['00-intro', '0-chapter-map', ...NAMES.flatMap((s, i) => SECS[i].blocks.length ? [s + '-00-map', ...SECS[i].blocks] : []), 'z-recap'],
};
