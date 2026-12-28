# Base36.4

[日本語](README.ja.md) | **[See it in the browser and pack your own program](https://harukaappscreate.github.io/base36.4/)**

**The text gets longer. The QR code gets smaller.**

Base36.4 packs a JavaScript program into a link that is written almost only with letters a QR code can store cheaply: `A-Z`, `0-9` and `-`. So a whole game fits into one QR code.

A site that opens links in the order base64url, DEFLATE, run as JavaScript can open these links **without any change**.

![The same game as a link, packed in the usual way and with Base36.4. The expensive letters are marked. Then the QR code appears.](images/before_after.gif)

## Results

Six games for the game engine [Playload](https://kitao.dev/playload/) now fit into one QR code each (version 40, error correction L, 23,648 bits at most).

| Game | Data before | Data after | QR code before | QR code after |
|---|---|---|---|---|
| [SHOGI 9x9](results/shogi.png) | 2,768 bytes | 2,958 bytes | 29,796 bits | 23,194 bits |
| [REVERSI](results/reversi.png) | 2,777 | 2,865 | 29,892 | 22,512 |
| [Pseudo 3D Racer](results/racer.png) | 2,787 | 2,960 | 29,996 | 23,180 |
| [Cube Maze 3D](results/cube.png) | 2,811 | 2,950 | 30,252 | 23,099 |
| [PL-8 CPU](results/pl8.png) | 2,717 | 2,999 | 29,252 | 23,459 |
| [reveal.](results/reveal.png) | 2,732 | 2,998 | 29,412 | 23,443 |

The data did not get smaller. It got larger. What shrank is the number of bits it takes in the QR code.

"Before" is the original version of each game. The page shows slightly different numbers for "the usual way", because there the very same shortened program is packed in both ways.

The links and QR codes "after" are in [`results/`](results/). Each of them was tuned for a long time (the base is 36.4 in five of them and 36.1 in SHOGI). The tool below alone gives slightly larger results, see "The tool alone".

## How it works

1. The data has two parts: a small unpacker, and the game.
2. The game is turned into one very long number, with a model that guesses the next letter and arithmetic coding.
3. That number is written **with 62 kinds of digits, in a base of about 36.4**. There are more kinds of digits than the base needs, so the same number can be written in very many ways.
4. A search picks a way in which the finished base64url text uses only the 37 letters `A-Z 0-9 -`.

A QR code stores those 37 letters in its alphanumeric mode, 5.5 bits each. All other letters of base64url cost 8 bits.

**Why is the base not a whole number?** With digits up to 15 there are two ways to write 25 in base 10: "2, 5" and "1, 15". Both give the same value, so from there on they are one and the same way. In base 9.7 the first gives 24.4 and the second 24.7. They stay apart, and the next digits can make up for the difference. In the same way the ways of writing melt together in base 36 and stay many in base 36.4. To read the number, all it takes is `x = x * 36.4 + digit`.

![How often the search reached the end, for 19 bases](images/bases_en.png)

A letter from an alphabet of 37 can carry 5.21 bits. In base 36.4 each one carries 5.19 bits, or 99.6 percent of that.

## Use it

In the browser: [the page](https://harukaappscreate.github.io/base36.4/#pack). Nothing is sent anywhere.

On the command line, with Node.js 20 or later (tried with 22):

```sh
# 1. make the link
node base364.mjs examples/racer.js --prefix "HTTPS://KITAO.DEV/playload/#1." --out racer

# 2. draw the QR code (npm install only once)
npm install
node make_qr.mjs racer.segments.json racer.png
```

`base364.mjs` needs nothing else. Only `make_qr.mjs` uses [qrcode](https://www.npmjs.com/package/qrcode) (MIT) to draw.

Do not paste the link into an ordinary QR code generator. Many of them store everything in byte mode, and then it does not fit. `racer.segments.json` says which part goes into which mode.

| Option | Meaning |
|---|---|
| `--prefix` | the link up to the data. Use capital letters wherever the site accepts them, they are cheaper |
| `--base` | sets the base. Without it the tool tries several, the largest first |
| `--model` | settings of the guessing, as JSON, in the form of `DEFAULT` in `base364.mjs` |
| `--out` | name of the output |

### What the program has to look like

- If the first line is a `//` comment it stays at the very beginning. (For Playload, which looks for `// @title ...` there.)
- The program is run with `eval`. Names that must be visible outside are written without a declaration. For Playload, `function tick(){...}` becomes `tick=()=>{...};`.
- Shorten it first, with terser for example. This tool does not rename variables or rewrite code.
- Letters outside ASCII become `\uXXXX`. Use them only inside strings.

### The tool alone

The programs in `examples/`, packed with this tool and no special settings. They had already been rewritten to be shorter.

| Program | Bits in the QR code | Fits into one? |
|---|---|---|
| `minesweeper.js` | 17,090 | yes (version 34) |
| `reversi.js` | 23,318 | yes |
| `racer.js` | 23,377 | yes |
| `cube.js` | 23,556 | yes |
| `shogi.js` | 23,674 | **no** (26 bits too many) |
| `pl8.js` | 23,871 | **no** |
| `reveal.js` | 23,920 | **no** |

For the versions in `results/` the names in the unpacker, the settings of the guessing and the names in each game were searched for a long time. That search is not in this repository. The page in the browser uses another DEFLATE library, so its numbers differ by a few bits.

## Shorter code for the editor of Playload

The QR codes are not the only use of this. The editor of Playload accepts up to 3,000 bytes after its own compression, and many games end up just below that line: 41 of the 63 games in Playload's Arcade list of 19 December 2026 use 2,900 bytes or more. The same guessing makes room there. The result is ordinary code of visible letters: copy it, paste it into the editor, press Run.

In the browser: **[make your code shorter](https://harukaappscreate.github.io/base36.4/#code)**. Paste the code as it is. The page tries two things, shortening with [terser](https://terser.org/) and packing, and shows what is smaller. Then it runs your code and the result next to each other, 600 frames with random buttons, twice, and compares every picture and every sound.

| Game | In the editor before | after | |
|---|---|---|---|
| reveal. | 2,996 bytes | 2,774 bytes | -222 |
| PL-8 CPU | 2,969 | 2,761 | -208 |
| Cube Maze 3D | 2,914 | 2,723 | -191 |
| REVERSI | 2,866 | 2,694 | -172 |
| SHOGI 9x9 | 2,898 | 2,740 | -158 |
| Pseudo 3D Racer | 2,823 | 2,708 | -115 |
| minesweeper ai. | 1,834 | 1,964 | +130, better left alone |

These programs had been shortened before, so this is the gain from packing alone. On the command line: `node playload_code.mjs examples/reveal.js --out short.js` (without terser and without the comparison).

There is no QR code here, so the letters are free: 60 visible ones, from the space to `[`, and the base is simply 60. The codes made for QR codes above do not help in the editor, they are longer.

**Even smaller, while you watch.** Variables may have any names, and some names are easier to guess. The page tries thousands of them, shows the number of bytes going down, and colours your code letter by letter: the darker, the more it costs. In one test REVERSI went from 2,694 to 2,674 bytes in 90 seconds. It wins less and less with time.

![The number of bytes goes down while the names of the variables change](images/search.gif)

- Keep your own code. Nobody can read or change the packed one.
- Small games get larger, and so do many games with a lot of emoji. The page then says that your code is already the smallest.
- Unpacking calculates with fractions. All browsers tried so far agreed, but no standard promises the last digit of `Math.log`.

## Experiments

- [`experiment/results.csv`](experiment/results.csv): 6 games, 19 bases, 5 places of the end mark. The bases 35.9, 35.5 and 34.5 reached the end in 90 of 90 tries. Eleven whole numbers from 36 to 20 reached it in 0 of 330. The whole numbers 18 and 16 reached it 6 and 5 times out of 30.
- `experiment/compare_bases.mjs` is a simpler version to try yourself. Its conditions differ from the table, so do its counts. With `racer.js`, bases that are not whole reached the end in 23 of 24 tries, whole ones in 1 of 48 (base 20). **So it is not true that a whole number can never work.**
- `experiment/growth.mjs` calculates by how much the ways of writing with 37 letters multiply with each digit. The most is about 36.5. With a base below that, the ways multiply on average.

```sh
node experiment/compare_bases.mjs examples/racer.js 36.2,35.5,36,35,32,28
node experiment/growth.mjs
```

## What was checked

- Four programs for reading QR codes (zbar, OpenCV, jsQR, ZXing) read all six codes in `results/`, letter for letter.
- All six games in `results/` were run in the engine of Playload v0.9.7 next to their originals, 3,600 frames each, with the same input, in three or more ways. Every command for picture and sound was the same.
- The versions made by the tool alone (all in the table above but `minesweeper.js`) were compared in the same way, 1,200 frames, two ways.
- One iPhone and two Android phones read the codes and played. Not every game was tried on every phone.

## Good to know

- **Unpacking takes a moment before the game starts.** It is slowest in browsers that are set to run JavaScript without optimization.
- In Chrome on Android with that setting, four of the six games ran. Cube Maze 3D stopped on the way, and SHOGI did not start. On the same phone the original versions of these two stopped as well. The cause is not known.
- **QR codes of version 40 are very fine.** Show them large on a screen. When they are small, the camera app may not read them.
- **If you can change the page that opens the link, you do not need this.** [Base45](https://www.rfc-editor.org/rfc/rfc9285) is simpler and a little denser: about 97 percent of the room in alphanumeric mode instead of about 94.
- Short programs gain nothing, because the unpacker has to fit in too. In one test the gain began at about 2,000 letters of minified code.
- Unpacking uses `eval`. It does not run on sites that forbid it.

## Earlier work

The parts of this method are not new. A search on 27 December 2026 (web, Google Scholar, Google Patents, J-PlatPat) did not turn up the same combination. Stack Exchange and the full text of some papers could not be checked. If you know of one, please open an issue.

| Idea | Earlier work | Difference |
|---|---|---|
| compressed data that uses only chosen letters | [ascii-zip](https://github.com/molnarg/ascii-zip) (2014), [Rosetta Flash](https://blog.miki.it/posts/abusing-jsonp-with-rosetta-flash/) (2014) | they arrange the bytes before base64 |
| leaning towards alphanumeric mode without changing the reader | [Yuan and Xu](https://files.sciengine.com/pdfs/1006-8961/C53BAE63162F4990B0EAE54370CC5405.pdf) (2022) | chooses how the URL is written, not the letters of compressed data |
| choosing one of many candidates that meets a constraint | guided scrambling (1991), [correction trees](https://arxiv.org/pdf/1211.1572) (Duda, 2012) | candidates do not come from a number system with extra digits |
| arithmetic coding that respects forbidden sequences | [Martin, Langdon, Todd](https://doi.org/10.1147/rd.272.0094) (1983) | the reader has to know the rules too. Here it does not |
| range coding in a base as large as the alphabet | [patent application US20110128169A1](https://patents.google.com/patent/US20110128169A1/en) (filed 2009) | only one way of writing, no search |
| bases that are not whole numbers have many ways of writing | [beta expansions](https://arxiv.org/pdf/math/0203024v1) | mathematics, not used for compression or constraints |
| an unpacker together with data in 6-bit letters | [Roadroller](https://github.com/lifthrasiir/roadroller) (2021) | does not aim at the alphanumeric mode of QR codes |
| a whole game in one QR code in alphanumeric mode | [qr-tower-defense](https://github.com/siddhantdubey/qr-tower-defense), [Pocket Island Flyover](https://cgrassdev.itch.io/pocket-island-flyover) (both December 2026) | use a reading page of their own |

The long explanation is an article in Japanese on Qiita: [Playload research note #7](https://qiita.com/haruka_apps/items/20069f6474ddaad66e04).

## Files

| | |
|---|---|
| `base364.mjs`, `make_qr.mjs` | the tool for QR codes |
| `playload_code.mjs` | the tool for shorter code |
| `examples/`, `results/` | programs to pack, and the six finished links and QR codes |
| `experiment/` | the experiments with bases |
| `docs/` | the page: `index.html`, `code_tools.js` (loaded only for the shorter code), and `run.html`, a simple page that opens such links in a closed box |
| `web/` | what `docs/` is made from |

## License and notes

- MIT License ([LICENSE](LICENSE)). The programs in `examples/` and `results/` are by haruka_apps too. For the parts by others see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- This is research by one person. It is not an official part of Playload.
- No warranty. Please check it in your own surroundings before you use it.
- The research, the measurements and the page were made together with an AI (Claude).
- QR Code is a registered trademark of DENSO WAVE INCORPORATED.
