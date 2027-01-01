---
name: iqurious-lectures
description: Make an IQurious lecture from the name of a book or a topic, with or without the person's own PDF. Use when someone says "make IQurious lectures on ..." or names a book, chapter or subject to teach.
---

# Make an IQurious lecture

Work in `lectures/`. Once per computer: `npm install`.

1. **Plan.** Choose one chapter and its sections (3 to 8). With a PDF, take titles and PDF page ranges from its contents pages. Without one, plan from your own knowledge.
2. **Set up.** `node tools/new.mjs --book "..." --chapter 1 --title "..." --sections "First; Second"` (add `--pdf file` and `@first-last` pages for a PDF). It prints the folder name, `<book>-ch1`.
3. **Read once.** `node tools/pack.mjs`, then read all of `build/writer-pack.md`: the brief, the drawing functions and a finished example.
4. **Write one section at a time.** `node tools/sectext.mjs --ch <folder> 1.1` gives the section and any source text. Write its boards in `blocks/`, then `sec/1.1.js`.
5. **Check.** `node tools/check.mjs --ch <folder> 1.1` until it is clean, and open the contact sheet it names. Fix anything crowded, overlapping or hard to read. Check every number with `node -e`.
6. **Show the person the first chapter before making the next.** Their comments go into `BRIEF.md` if they apply to every lecture.
7. **Make the film.** `node tools/pipe.mjs <folder>`: voice, pictures, join. Run it in the background. The film, subtitles and chapter list are in `build/<book>/<folder>/out`.

Never copy a book's sentences, examples, figures or exercises, and never commit a PDF.
