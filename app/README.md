# IQurious Books

A book reader with a live teaching board beside the page. Claude writes a short script, and the board draws and speaks it straight away.

- `studio/`: the board engine. A few plain words, such as `solve x^2-5x+6=0`, become a drawn, moving lesson.
- `home/`: the reading and page-matching code, and a version that runs on your own PC (`home/README.md`).
- `app/`: the app itself. It is made to run as a Claude artifact.

## Build

```
cd app
node build.mjs
```

The app is then in `app/dist`. It needs nothing installed except Node.js.

Publish `app/dist` as a Claude artifact, or put it on any web host. The parts that ask Claude for a lesson use the artifact it runs in, so on a plain web host they do not work. The natural voice needs its Kokoro model files (about 190 MB) beside the app in `dist/kokoro`; they are not in this repository. Without them the app uses its other voices.
