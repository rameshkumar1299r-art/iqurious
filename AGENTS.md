# For AI agents

This repository makes narrated, animated lectures from a book or a topic.

1. Read `.claude/skills/iqurious-lectures/SKILL.md` for the whole process, then `lectures/BRIEF.md` (how to teach and lay out a board) and `lectures/lib/API.md` (drawing functions).
2. Set up: `cd lectures && npm install`.
3. Make a chapter: `node tools/new.mjs --book "<book>" --chapter <n> --title "<title>" --sections "<one>; <two>"`. Add `--pdf <file>` if the user has the book.
4. Write the boards. `lectures/demo-ch1/` is a small finished example.
5. Check: `node tools/check.mjs --ch <chapter folder>`, and look at the pictures it makes.
6. Voice, film and join: `node tools/pipe.mjs <chapter folder>`. This is slow; run it in the background.

Teach in your own words. Do not copy a textbook's text or figures, and do not commit books, finished lectures or keys.
