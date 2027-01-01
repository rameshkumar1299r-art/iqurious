# IQurious Home

Your library, a reader, a talking board and a tutor. It runs on your PC; books and notes stay there, in the `IQurious` folder of your user folder.

## Start it on the PC

1. Open `Start IQurious.cmd`. A small black window opens, then the app in your browser at `http://127.0.0.1:4180`.
2. Keep the black window open while you read. Closing it closes IQurious.

It needs Node.js. The tutor and Claude's own pictures need Claude Code, signed in on the PC.

## Use it on the iPad

The PC and the iPad must be on the same home Wi-Fi, and the PC must be awake with IQurious open.

1. On the PC: **Settings** (bottom left), then turn on **Use on iPad**. An address and a six-number code appear.
2. If Windows asks about the network, allow **private networks** only.
3. On the iPad: open that address in Safari. You will see "Pair with your PC".
4. For an app icon: Share, then **Add to Home Screen**, and open IQurious from the icon.
5. Type the code. It works once and for five minutes; **New code** makes another. Five wrong codes stop pairing for five minutes.

The icon and Safari may count as two devices. If the icon asks for a code again, make a new one.

Next time, turn **Use on iPad** on again: it is off whenever IQurious starts. The iPad stays paired unless you remove it or do not use it for 90 days. If the PC's address changes, open the new address, pair again, and add a new icon.

**Remove**, in the same place, cuts a device off at once. Turning the switch off cuts all of them off at once.

### What the iPad can and cannot do

It can read, listen, highlight, write notes, add a PDF, and ask the tutor (this uses the Claude account on your PC). It cannot turn the switch on or off, pair or remove devices, remove books, or see your PC's folders or sign-in.

### How safe it is

The connection is plain HTTP: **not encrypted**. Someone on the same Wi-Fi with the right tools could read what passes, including the key that keeps the iPad paired. Use it at home, never on café, hotel or college Wi-Fi. If the PC's address changes while it is on, it turns itself off.

## Not tested on a real iPad

All of this was checked only in Chrome on the PC, at iPad sizes with pretend touch. Still to be tried on the iPad itself:

- the home-screen icon, and whether it needs its own pairing
- voices, which iPadOS starts only after you tap Play
- choosing words by long press next to the iPad's own menu, double tap to read, two-finger zoom
- the on-screen keyboard, the full board, and very long books
- reaching the PC over real Wi-Fi and through the Windows firewall

It is written for iPadOS 17.5 or later. It does not work without the PC.

## Tests

From this folder: `node tests/pair.mjs` checks pairing on a second address inside the PC and never opens the real one. `node tests/app.mjs book.pdf outFolder` runs the whole app in Chrome with a pretend Claude.
