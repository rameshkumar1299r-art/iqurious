# IQurious

Name a book or a topic, and make your own lectures on it: drawn by code, spoken by a computer voice, explained from the beginning.

IQurious is a free, open-source (MIT) **AI lecture maker**: it turns a textbook, a chapter or a topic into a narrated, animated video lecture. An AI coding agent such as Claude Code writes the boards, code draws the animations, the Kokoro text-to-speech model speaks them on your own computer, and FFmpeg joins the film. It suits mathematics, science, economics and other subjects taught from a book.

There are two ways to do it here:

| | How it works | Good for |
| --- | --- | --- |
| [`lectures/`](lectures) | Every board is planned, written, checked and looked at, then made into a film | The best quality. Slow |
| [`app/`](app) | The IQurious Books app. Claude writes short scripts while you read, and the board draws them at once | Help with the page in front of you. Quick, much simpler boards |

## Start

```
git clone https://github.com/rameshkumar1299r-art/iqurious
cd iqurious/lectures
npm install
node tools/new.mjs --book "Linear Algebra" --chapter 1 --title "Vectors" --sections "Adding vectors; Length and angle"
```

Then ask Claude Code, *make an IQurious lecture on vectors*, or follow [`lectures/README.md`](lectures/README.md).

## Why the good lectures are not real time yet

Real time needs faster AI. These are measurements from making one complete book with this system:

| | |
| --- | --- |
| Finished lecture | 10 h 31 min, in 39 sections |
| Text written by the AI, thinking included | 5.25 million tokens, about 0.5 million for each hour of lecture |
| Time the AI worked | 17.3 hours, about 1 h 38 min for each hour of lecture |
| Speed, checks and corrections included | about 84 tokens a second |
| Voice and film | about 1 more hour for each hour of lecture, on a small laptop without a graphics card |

So writing takes about **1.6 times longer than watching**, before any voice or film.

To only just keep up, the whole process would have to run at about **140 tokens a second**, checks included. For a lecture that starts at once and never waits, 2 to 3 times today's speed is a more comfortable guess. The film step would also have to go: the player can already draw boards live.

Until then, the app answers live with much shorter scripts, and the best lectures are made ahead of time.

## What is not here

The finished lectures and their scripts, and any textbook. Use books you have the right to use, keep their files off GitHub, and teach in your own words.

## Thanks to

- Voices: [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) and kokoro-js (Apache 2.0), ONNX Runtime Web (MIT), phonemizer
- Fonts: Geist, Geist Mono, Instrument Serif, Noto Serif Display and STIX Two (SIL Open Font License)
- PDF.js (Apache 2.0), mp4-muxer (MIT), Puppeteer, FFmpeg
- Maps: Natural Earth (public domain)
- The app loads some text and pictures live from Wikipedia and Wikimedia Commons, with credit beside them

## Licence

The code is under the [MIT licence](LICENSE). Fonts and libraries that come with it keep their own licences.
