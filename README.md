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

The 3D arcade games and Forest Run load three.js from cdnjs, so they need an internet connection. Isla's Farm carries its own copy in `games/islas-farm/vendor/`.

## Run it locally

```sh
python3 -m http.server
```

Then open http://localhost:8000.

## Isla's Farm: the bigger farm

Isla's Farm now runs through the seasons and has a lower farm to explore.

- **Seasons and weather.** Each season lasts 4 days (a 16-day year). Every day has its own weather: sunny, cloudy, showers with a rainbow afterwards, rain, thunderstorms, mist, or snow in winter. Snow settles, leaves turn in autumn, the pond freezes at the edges, and rain waters the crops.
- **Crops.** Dig, plant, water and harvest in the vegetable patch or the long field. Fill the watering can at a blue tap. Watered crops grow one step each night, and nothing grows outdoors in winter. Press `Q` (or tap the seed button) to choose seeds.
- **Tractor.** Walk up to the tractor and press `E` to drive. Press `T` (or tap Tool) to switch between plough, seed drill, sprayer and harvester. Each tool works on the field plots that pass under it.
- **Farm shop.** Grandma Rose buys the harvest and sells seeds. Apples come from the orchard over the river (summer and autumn) and tomatoes from the greenhouse (all year).
- **Animals.** Lambs, a foal, a calf, a piglet, chicks and a duckling stay close to their mums. Animals shelter from rain, drink from full troughs, come over to see Isla, lie in the sun and move away from a moving tractor. Scout the dog follows Isla, helps bring animals home and sleeps in his kennel at night.

To preview a season or weather type, add it to the address, for example `games/islas-farm/?season=winter&weather=snow`. Seasons are `spring`, `summer`, `autumn` and `winter`. Weather types are `sunny`, `cloudy`, `showers`, `rain`, `storm`, `mist` and `snow`.
