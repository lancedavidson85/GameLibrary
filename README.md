# GameLibrary

Free games to play in the browser: https://lancedavidson85.github.io/GameLibrary/

It's a plain static site, so there's nothing to build or install.

## Add a game

1. Put the game in `games/<slug>/index.html`. A link to `../../` takes players back to the shelf.
2. Add an entry to [`games.js`](games.js):

| Field | What it does |
| --- | --- |
| `slug` | The game's folder name inside `games/` |
| `title` | Name on the box and the card |
| `section` | Shelf it sits on: an `id` from `window.SECTIONS` in the same file |
| `call` | Library-style call number, such as `793.7 REV` |
| `blurb` | One or two sentences for the card |
| `details` | Any label and value pairs, such as `Players: "1 to 8"` |
| `color` | Box colour |
| `ink` | Text colour on the box |
| `art` | Box art as SVG shapes on a 200 × 280 canvas. The title prints over the top third |
| `cover` | An image in the game's folder, used instead of `art` |

The box, card and date stamps are created from that entry. The first game listed is the one shown off the shelf. Shelves appear in the order of `window.SECTIONS`.

## Arcade games

29 of the games share one engine in [`assets/arcade/`](assets/arcade/), which handles player profiles, settings and scores. Each page picks its game with `<body data-game="ID">`; the rest of the games are self-contained pages.

The 3D arcade games and Forest Run load three.js from cdnjs, so they need an internet connection. Isla's Farm carries its own copy in `games/islas-farm/vendor/`, and can use real glTF models for Isla, the animals and props. See [`games/islas-farm/models/README.md`](games/islas-farm/models/README.md).

## Run it locally

```sh
python3 -m http.server
```

Then open http://localhost:8000.
