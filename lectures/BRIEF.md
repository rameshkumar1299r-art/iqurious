# How to write an IQurious lecture

A lecture is a row of **boards**. Each board is one file in `blocks/`: spoken lines, and a `draw` function that draws them as they are said. A section is 3 to 12 boards. `demo-ch1` is a finished small example: copy its shape.

## Teaching

Every new idea goes through five steps, in this order:

1. **Situation.** A concrete thing the listener can picture.
2. **Tension.** What goes wrong, or what we cannot answer yet.
3. **Mechanism.** How it works, seen in the picture.
4. **Formal.** Only now the definition, rule or formula.
5. **Consequence.** What it lets us do, with real numbers.

- Assume the listener knows little. Explain every word and symbol the first time it is used.
- Say what stays the same before what changes. Define a thing by showing what it is not.
- Show every step of a calculation, and say why each one is allowed. Slow down at the step where people get lost.
- Each board ends by opening the door to the next. The whole section should sound like one talk.
- End the section with one question to try. One line is exactly `Pause and try it.`, then the answer is worked out.
- Say "lecture", never "class" or "video". No exercise lists.
- Use your own words, examples and pictures. Never copy a book. Check every number with a calculation.

## Narration

- 6 to 11 lines a board, one small step each. At most 20 words in a sentence.
- Write maths the way it is spoken: "x squared", "two n minus one". No TeX in spoken lines.
- `[[name]]` marks the word where something happens. Put it just before the word that names the thing. `start`, `end` and `L1`, `L2` … are taken.
- When a symbol or number is spoken, light it up softly for about a second.

## The board

- The page is 1920 × 1080, white. Keep to x 60–1860 and y 120–980. Leave the top-left label (x 90–650, y 62–102) and everything below y 990 free.
- A headline in two tones at the top: the point in ink, the rest in grey.
- One path for the eye. Usually words and formulas on the left from x 96, the picture on the right from about x 1000.
- At most 25 words and 3 groups of things in view. Say the rest.
- Key formulas 50–66 px, notes 32–40 px, nothing under 30 px. Fill the height down to about y 950.
- Finished work turns grey (`#8A8A90`).
- A colour means one thing for the whole board: blue `#0B3D91`, green `#15803D`, violet `#7C3AED`, coral `#C96F4F` (`PAL` in `lib/space.js`).
- Something is being drawn from the first moment. Time every movement to a `[[name]]`, never to fixed seconds.
- Move only what explains. No wipes, zooms or decoration. Boards change with a plain crossfade by themselves.
- Pictures are drawn in code. No page images and no photographs.

## Code

- Everything comes from time alone: no `Math.random`, nothing remembered between frames.
- Words go through `rich()`, formulas through `math()`. Make both inside `draw()`, not at the top of the file.
- Type logic symbols directly (∀, ∃, ∧) when a TeX name is missing. `lib/API.md` lists every drawing function.

## The section file, `sec/1.1.js`

```js
export default {
  blocks: ['1.1-01-first-board', '1.1-02-second-board'],   // in order; the title card is added for you
  topics: ['First topic', 'Second topic'],                 // each board's `topic` is its place in this list, from 0
  key: '$a^2 + b^2 = c^2$',                                // one formula or fact, 60 characters at most
  recap: 'One spoken sentence of twelve to twenty five words.',
  captions: { '1.1-01-first-board': ['one for each spoken line', null] },   // null: no caption
};
```

## Before you call it done

`node tools/check.mjs --ch mybook-ch1 1.1` must be clean. Then open the contact sheet it names and look: nothing overlapping, nothing cut off, and the main thing large enough to read on a phone.
