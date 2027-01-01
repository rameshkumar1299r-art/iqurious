/* The title card of 1.1. */
import { sectionOpener } from '../../lib/book.js';
import { SECTIONS } from '../topics.js';
const S = SECTIONS['1.1'];
export default sectionOpener({
  sec: '1.1', title: S.title, chapter: "Chapter 1  Patterns in numbers", pages: S.pages, topics: S.topics,
  lines: ["Section 1 point 1. Why odd numbers build squares."],
});
