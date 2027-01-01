# Lecture maker

Turns written boards into a narrated 1080p, 60 frames a second film, with subtitles and a chapter list.

## You need

- [Node.js](https://nodejs.org) 20 or later and Google Chrome.
- Then, in this folder: `npm install`

The voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M). It runs on your computer and is free; its model is downloaded the first time.

## See the demo

```
node tools/serve.mjs
```

Open http://localhost:4500. Until you make the voice it plays silently.

## Make your own

```
node tools/new.mjs --book "Linear Algebra" --chapter 1 --title "Vectors" --sections "Adding vectors; Length and angle"
```

This makes the folder `linear-algebra-ch1`. With your own PDF, add `--pdf file.pdf` and the PDF pages of each section: `"Adding vectors @12-20; Length and angle @21-30"`. The PDF and its text stay in `build/`, which git ignores.

Now the boards have to be written, by you or by an AI coding tool. In Claude Code, open this repository and say: *make an IQurious lecture on vectors*. By hand, or with another tool:

```
node tools/pack.mjs                                   # one file to read or hand to the AI: build/writer-pack.md
node tools/check.mjs --ch linear-algebra-ch1 1.1      # checks a section and makes a contact sheet
node tools/pipe.mjs linear-algebra-ch1                # voice, pictures, film
node tools/joinbook.mjs linear-algebra-ch1 linear-algebra-ch2     # several chapters in one film
```

Finished films are in `build/<book>/<chapter>/out`.

## Settings

All optional. Put them in `lectures/.env`, which git ignores.

| Name | What it does |
| --- | --- |
| `IQ_CHROME` | where Chrome is, if it is not found |
| `IQ_BUILD` | another place for the large files |
| `ELEVENLABS_API_KEY`, `GEMINI_API_KEY` | paid voices; also set `voice.engine` in the chapter's `lecture.js` to `eleven` or `gemini` |

## What is here

- `BRIEF.md`: how a good board is taught, written and laid out
- `lib/`: the drawing engine; `lib/API.md` explains it
- `tools/`: the commands
- `demo-ch1/`: a finished two-board example

## Faster voice

Kokoro lines are shared between two small workers on your computer (set `IQ_VOICE_WORKERS` and `IQ_VOICE_THREADS` to change that). Other Windows computers with Node can help: see the top of `tools/voicehub.mjs`. Only let computers you trust reach that address.
