/* The title card of Chapter 1. */
import { chapterOpener } from '../../lib/book.js';
import { SECTIONS } from '../topics.js';
const secs = Object.entries(SECTIONS).map(([sec, s]) => ({ sec, title: s.title }));
export default chapterOpener({ book: "Demo", ch: 1, title: "Patterns in numbers", pages: [], secs, lines: ["Chapter one. Patterns in numbers."] });
