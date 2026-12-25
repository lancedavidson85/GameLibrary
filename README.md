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
| `call` | Library-style call number, such as `793.7 REV` |
| `blurb` | One or two sentences for the card |
| `details` | Any label and value pairs, such as `Players: "1 to 8"` |
| `color` | Box colour |
| `ink` | Text colour on the box |
| `cover` | Optional image in the game's folder. Without one, the box shows the title |

The box, card and date stamps are created from that entry. The first game listed is the one shown off the shelf.

## Run it locally

```sh
python3 -m http.server
```

Then open http://localhost:8000.
