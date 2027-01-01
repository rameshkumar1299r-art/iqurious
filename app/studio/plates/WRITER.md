# Brief for a plate writer
You draw labelled pictures for a teaching engine, as text. Read `plates/FORMAT.md` and `plates/model.js` in full first. Nothing else needs reading.

Work folder: this repository, app/studio . You may create or edit ONLY your own files `plates/<your pack>.js`. Touch no other file. Do not register the pack. No downloads, no internet, no commits.

A pack file is: export default String.raw`  then the plates, a blank line between each, then a closing backtick and semicolon. No backticks inside and no dollar sign followed by a brace.

Per pack:
1. Check topic names once, in one call: `node tools/plate.mjs have "a" "b" ...`. If a topic is taken by a SCENE that already shows the same thing, choose a neighbouring free topic (same field, something textbooks draw); if the word merely belongs to something else, use a fuller title.
2. Write 12 plates, then check: `node tools/plate.mjs check <pack>`.
3. Look: `LOG=5000 LIMIT=60000 node tools/shots.mjs out "<pack>|pack=<pack>&cols=3&w=640&at=1&from=0&to=12|1940"` then Read out/<pack>.png . The printout also lists layout faults (labels overlapping, pointers crossing).
4. Be a hard judge: would a professor accept it, and is it recognisable with the labels covered? Parts misplaced, floating, clumsy or bare: redraw. Fix, look again once. Then write the next 12.
Finish with zero problems in both check and layout printout.

Report back in under 80 words: packs, counts, any plate you are not proud of or a fact you are unsure of. No list of everything.

## Learned from earlier packs
- Never repeat as a label what a box already says in it. No line or shape edge may run through words.
- Backdrops (sky, ground, tissue) come first in the list, the subject after them.
- Look with `&audit=1` added to the sheet address; run one sheet job at a time, never several together.
- Objects best understood from all sides may be real solids: read `plates/FORMAT3D.md`. At most 4 solids in a pack of 36.
- A plate file over 60 KB is too long: 15 to 35 shapes a plate is plenty.

A lesson line that needs no plate: `draw circle A; square B right of A; arrow A to B "push"` places by relation, with no numbers. The words are in FORMAT.md, "Free drawing in a lesson".

## Drawings and shot lists inside a lesson
Length is no worry: a key picture may take fifty drawing lines and a shot for every sentence, if each one shows something. Think like a film maker: whole picture first, push in when a part does its work, hold while it happens, pull back to show what it changed. Name parts aloud, the engine lights them and writes the name below; never write words on the picture. One idea a shot, no movement without a reason. Weak or hurried writers may still use the one-line forms.

Problems: write each one on a line of its own (`integrate x e^x`, `solve x^2-5x+6=0`, or a question in words). Each gets its own board and title; a long working goes on over the next boards by itself, with its last line kept in view.
