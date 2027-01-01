# The book page as the stage

`page 42` puts a page of the book on the board. Everything under it is a `+` line: first what is printed on the page (only when there is no real PDF page), then what to do on it.

    # Limit of a function
    > Some questions are about where a function is heading.
    page 42
    + chapter 2. Limits
    + title 2.1 Limit of a Function
    + Some questions are not about where a function is, but about where it is heading. Take $f(x) = x^2$.
    + table f(x) = x^2 at 2, 2.5, 2.9 and 4, 3.5, 3.1
    + Both columns settle near ___.
    + read "Some questions are not about"
    + highlight "where it is heading"

## What is printed on the page
| line | gives |
|---|---|
| `title ..` `section ..` `sub ..` | headings |
| `chapter ..` | the small line at the top of the page |
| `Definition: ..` `Example: ..` `Theorem (name): ..` `Proof: ..` `Note: ..` | named, numbered by itself |
| `$ .. $` alone on a line | a centred formula; inside a sentence it stays in the line |
| `table f(x) = x^2 at 2, 2.9 and 4, 3.1` | a table whose values are worked out, one half for each side |
| `table a \| b ; 1 \| 2 ; 3 \| 4` | a table as given |
| `figure x^2 from 0 to 4 at 3 / caption` | a small graph |
| `___` | a blank to be filled by hand later |

`page 42 letter` for US Letter; A4 otherwise. A page that was shown once is kept: later just write `page 42`.

## What to do on it (said and done at the same moment)
| line | does |
|---|---|
| `read "words on the page"` | the camera goes there; those lines are bright, the rest is dim |
| `highlight ".."` `underline ".."` `circle ".."` | marks, highlighter behind the ink |
| `note "words" : short remark` | blue handwriting in the margin |
| `fill 9` | the next blank is filled by hand; `fill 2 : 9` picks the second blank |
| `zoom "x^2"` / `zoom out` | very close, and back to the whole page |
| `lift table` or `lift figure` | it leaves the page and becomes a live drawing. Then, if wanted, each at its own sentence: `curve`, `limit 3`, `settle` |
| `lift table : x^2` | on a real page: the formula behind the table, used only if it agrees with the numbers |
| `lift "a sentence"` or `cut 7` | a cut-out of the page beside it, with its page number |
| `walk`, then `key 3 : why it matters`, `later 5`, `skip 8 : reason` | revise the page paragraph by paragraph; nothing is hidden, only dimmed |

Copy a few words exactly from the page. If they are not found, the nearest line is taken. Paragraphs can also be named by number (`read 4`) or kind (`read definition 1`). `PAGES.text('42')` gives the numbered paragraphs of a page for the teacher.

## For the app
    import { PAGES } from './scenes-page.js'; import { pdfPage, cleanScan } from './pagepdf.js';
    PAGES.real('42', pdfPage({ n: 42, w, h, image, runs, render, changed }))
`w, h, runs` come straight from `runsOf(page)` in home/core/extract.mjs; `image` is any canvas of the page; `render(scale, [x0, y0, x1, y1])` gives a sharper part when the camera is close. A scan: `image: cleanScan(image)`, `runs: []`. With no words known, quotes are not guessed: the page stays whole, and only paragraph numbers (`key 3`, `cut 4`) and `walk` point at places.

A stage of any shape (iPad upright, phone) without the 16:9 board: `stagePage(g, planPage(P, beats, lines, { at, end }), t, { x, y, w, h })` from pagestage.js. The page always keeps its own shape.

Figures beside the page: `planPage(..., { shows })`, each `{ P, B, t, stop, max, marks: [{ b, sz, t, for }] }` = page, box on it, from, until, largest zoom, labels lit at a time. On an upright screen the figure stands under the text and may be drawn up to 2.1 times its printed size. Whatever the window edge would slice (a neighbour column, a margin label) is wiped, whole lines of the text never are. home/web/pageboard.js builds the beats, the lit parts and the shows from the extracted book.

Fonts: STIX Two Text, SIL Open Font License 1.1 (fonts/STIX2-OFL.txt).
Tests: `node tests/page.mjs`; pictures: `tests/page.html?cells=board:time:1920x1080:950`.
