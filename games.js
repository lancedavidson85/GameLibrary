/* The catalogue. To add a game, put it in games/<slug>/index.html and add an entry here.
   README.md explains each field. */
window.SECTIONS = [
  { id: "arcade", name: "Arcade" },
  { id: "runs", name: "3D runs and flights" },
  { id: "worlds", name: "3D worlds" },
  { id: "puzzles", name: "Puzzles" },
  { id: "friends", name: "With friends" },
  { id: "quiet", name: "Quiet corner" }
];

(() => {
  /* Box pictures are drawn on a 200 by 280 canvas. The title is printed over the top third. */
  const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const bar = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const shape = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const line = (d, stroke, width) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const star = (x, y, r, fill) => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .45 : r;
      d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + " " + (y + q * Math.sin(a)).toFixed(1);
    }
    return shape(d + "Z", fill);
  };
  const grid = (cols, rows, draw) => {
    let out = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out += draw(c, r);
    return out;
  };

  const TURNS = "1 to 4, taking turns";
  const STEER = "Drag, or arrow keys";
  const HOP = "Drag to steer, tap or Space to hop";

  window.GAMES = [
    {
      slug: "demolition-duel", title: "Demolition Duel", section: "arcade", call: "794.8 DEM",
      blurb: "Two robot teams, one fortress in the way. Pull back, judge the wind and fire right across the map.",
      details: { Players: "1, or 2 on one device", Controls: "Drag back to aim, or W, S and Space" },
      color: "#f4a63a", ink: "#2b1608",
      art: shape("M0 236Q60 214 110 236T200 228V280H0Z", "#6b3f1d") + line("M34 212Q92 84 156 172", "#fff3d6", 4) +
        grid(3, 4, (c, r) => bar(126 + c * 20, 154 + r * 20, 18, 18, (c + r) % 2 ? "#8d2f1c" : "#b9452b")) + shape("M150 146l14 16 22-6-10 20 14 16-24-2-10 20-8-22-24-2 18-14z", "#ffe45c") +
        bar(18, 206, 26, 26, "#1d5fa8", 5) + dot(31, 196, 12, "#dfe9f2") + bar(38, 206, 24, 9, "#2b1608", 4)
    },
    {
      slug: "neon-knockout", title: "Neon Knockout", section: "arcade", call: "794.8 KNO",
      blurb: "Four rooftop fighters, best of three rounds. Fireballs, rising spins and screen-shaking supers.",
      details: { Players: "1, or 2 on one keyboard or with gamepads", Controls: "Keyboard, gamepad or touch" },
      color: "#8f1d2c", ink: "#ffe9c7",
      art: dot(168, 112, 13, "#ffe9c7") + shape("M0 262V214h16v-18h18v30h14v-42h20v40h12v-24h18v34h24v-52h16v40h14v-28h20v36h10v-20h18v62Z", "#5c1020") +
        bar(0, 260, 200, 20, "#2a0810") + line("M0 260H200", "#ff4fa3", 3) +
        line("M58 206L44 234L36 260", "#ff5a4e", 9) + line("M58 206L96 196L126 184", "#ff5a4e", 9) + line("M64 162L58 206", "#ff5a4e", 14) +
        line("M62 170L46 190", "#ff5a4e", 7) + line("M62 170L84 180", "#ff5a4e", 7) + dot(64, 150, 11, "#ffe9c7") +
        line("M150 204L136 232L130 260", "#7df9ff", 9) + line("M150 204L166 234L172 260", "#7df9ff", 9) + line("M144 158L150 204", "#7df9ff", 14) +
        line("M146 168L160 188", "#7df9ff", 7) + line("M144 166L122 170L106 166", "#7df9ff", 7) + dot(146, 146, 11, "#ffe9c7") +
        star(114, 176, 22, "#ffd23f") + dot(114, 176, 6, "#fff")
    },
    {
      slug: "neon-rally", title: "Neon Rally", section: "arcade", call: "794.8 RAL",
      blurb: "Fast, glowing table tennis. Out-aim your rival and be first to seven.",
      details: { Players: "1, or 2 on one device", Controls: "Drag, or keyboard" },
      color: "#0b1030", ink: "#7df9ff",
      art: line("M100 96V270", "#33407f", 3) + bar(18, 120, 12, 62, "#ff4fa3", 6) + bar(170, 176, 12, 62, "#7df9ff", 6) + line("M34 152L128 200", "#ffffff55", 8) + dot(134, 203, 11, "#fff")
    },
    {
      slug: "prism-breaker", title: "Prism Breaker", section: "arcade", call: "794.8 BRE",
      blurb: "Bounce the ball, smash the wall of colour and catch what falls out.",
      details: { Players: "1", Controls: "Drag, tap or Space to launch" },
      color: "#4a1d96", ink: "#ffd9f4",
      art: grid(5, 4, (c, r) => (c + r * 2) % 7 === 3 ? "" : bar(12 + c * 36, 100 + r * 22, 32, 17, ["#ff5d73", "#ffb03a", "#4be3a4", "#54b8ff"][r], 3)) + line("M88 176L112 226", "#ffffff55", 7) + dot(114, 230, 9, "#fff") + bar(74, 252, 74, 12, "#ffd9f4", 6)
    },
    {
      slug: "neon-nibbler", title: "Neon Nibbler", section: "arcade", call: "794.8 NIB",
      blurb: "Collect sparks and grow your trail. The only thing in your way is you.",
      details: { Players: "1", Controls: "Swipe, on-screen pad or arrow keys" },
      color: "#06291f", ink: "#8dffb0",
      art: line("M30 250H92V196H42V136H130V224H164", "#2fd673", 20) + dot(164, 224, 14, "#8dffb0") + dot(168, 219, 3, "#06291f") + star(166, 142, 15, "#ffe45c")
    },
    {
      slug: "prism-drop", title: "Prism Drop", section: "arcade", call: "794.8 DRO",
      blurb: "Turn falling shapes, pack them tight and clear the lines.",
      details: { Players: "1", Controls: "On-screen buttons or keyboard" },
      color: "#e8e4ff", ink: "#2a1a6b",
      art: [[3, 1, "#ff5d73"], [3, 2, "#ff5d73"], [4, 2, "#ff5d73"], [3, 3, "#ff5d73"], [0, 5, "#ffb03a"], [1, 5, "#ffb03a"], [0, 6, "#ffb03a"], [1, 6, "#ffb03a"], [2, 6, "#12a97a"], [3, 6, "#12a97a"], [4, 6, "#12a97a"], [2, 5, "#12a97a"], [5, 6, "#3c7dff"], [5, 5, "#3c7dff"], [5, 4, "#3c7dff"]]
        .map(([c, r, f]) => bar(17 + c * 28, 82 + r * 28, 26, 26, f, 4)).join("")
    },
    {
      slug: "orbitfall", title: "Orbitfall", section: "arcade", call: "794.8 ORB",
      blurb: "Waves of raiders, one ship and a small blue planet behind you. Hold the line.",
      details: { Players: "1", Controls: "Drag to fly, or keyboard and Space" },
      color: "#10131f", ink: "#ffcf5a",
      art: dot(100, 360, 130, "#2f7fd6") + shape("M40 262q30-26 60-8t56-2l-20 28H52z", "#3fae6b") + grid(4, 2, (c, r) => shape(`M${28 + c * 42} ${104 + r * 34}h20l-4 16h-12z`, r ? "#e65cff" : "#ff5d4a")) + line("M100 182V206", "#ffcf5a", 5) + shape("M100 208l18 30-18-8-18 8z", "#f4f7ff")
    },
    {
      slug: "neon-relay-pinball", title: "Neon Relay Pinball", section: "arcade", call: "794.8 PIN",
      blurb: "Charge the relay, chain the bumpers and keep the ball out of the drain.",
      details: { Players: "1", Controls: "Touch buttons, or arrow keys and Space" },
      color: "#c81e4a", ink: "#fff1c9",
      art: [[62, 140], [136, 132], [100, 184]].map(([x, y]) => dot(x, y, 24, "#fff1c9") + dot(x, y, 15, "#ff8a2a")).join("") + line("M34 226L84 252", "#1fd1c1", 13) + line("M166 226L116 252", "#1fd1c1", 13) + dot(148, 188, 9, "#fff")
    },
    {
      slug: "rocket-run", title: "Rocket Run", section: "arcade", call: "794.8 ROC",
      blurb: "Thread your rocket through the asteroids and scoop up every star you can.",
      details: { Players: "1", Controls: STEER },
      color: "#ff6b4a", ink: "#2a0d25",
      art: dot(42, 130, 20, "#8b3140") + dot(162, 214, 26, "#8b3140") + dot(154, 206, 6, "#b14a50") + star(160, 122, 15, "#ffe99a") + shape("M100 116q28 34 20 88H80q-8-54 20-88z", "#fff6ea") + dot(100, 162, 10, "#2a7fa8") + shape("M80 176l-18 38 20-8zM120 176l18 38-20-8z", "#2a0d25") + shape("M86 208h28l-14 44z", "#ffe45c")
    },
    {
      slug: "star-catcher", title: "Star Catcher", section: "arcade", call: "794.8 CAT",
      blurb: "Stars are falling. Touch them before they land, and look out for blue gems.",
      details: { Players: TURNS, Controls: "Tap or click" },
      color: "#223a8f", ink: "#ffe99a",
      art: line("M50 96V122M118 100V146M160 90V104", "#5f7ad6", 6) + star(50, 144, 22, "#ffd23f") + star(118, 170, 26, "#ffd23f") + star(160, 122, 16, "#ffd23f") + shape("M52 200l14 16-14 20-14-20z", "#6fe3ff") + shape("M84 246q36 26 72 0l-8 34H92z", "#f08a5d")
    },
    {
      slug: "planet-pop", title: "Planet Pop", section: "arcade", call: "794.8 POP",
      blurb: "Pop each planet while it glows. Gold ones are worth more.",
      details: { Players: TURNS, Controls: "Tap or click" },
      color: "#ffd1dc", ink: "#5b1542",
      art: dot(64, 148, 34, "#ff7a59") + line("M18 162Q64 176 112 132", "#5b1542", 6) + dot(142, 206, 40, "#f5b81f") + dot(130, 194, 9, "#ffdf7a") + dot(48, 236, 22, "#6a5cff") + line("M146 106v18M126 116l10 12M168 116l-10 12", "#5b1542", 5)
    },

    {
      slug: "forest-run", title: "Forest Run", section: "runs", call: "796.4 FOR",
      blurb: "A fox, a moonlit forest and a path that never quite stops. Steer, jump and keep going.",
      details: { Players: "1", Controls: "Drag to steer, let go to jump, or keyboard" },
      color: "#14342b", ink: "#ffc48a",
      art: dot(150, 116, 22, "#f7efcf") + [[24, 128], [58, 146], [178, 150]].map(([x, y]) => shape(`M${x} ${y}l28 92h-56z`, "#2b6b4f")).join("") + shape("M0 230H200V280H0Z", "#0c211b") + shape("M84 280l14-50h12l22 50z", "#a98455") + shape("M78 182l8 16h28l8-16 4 28-26 26-26-26z", "#f07a2b") + shape("M88 216h24l-12 18z", "#fff3e0") + dot(92, 208, 3, "#14342b") + dot(108, 208, 3, "#14342b")
    },
    {
      slug: "penguin-slide", title: "Penguin Slide", section: "runs", call: "796.9 PEN",
      blurb: "Belly-slide down sparkling ice, leap the cracks and gather fish under the northern lights.",
      details: { Players: TURNS, Controls: "Drag to slide, tap or Space to hop" },
      color: "#bfe6f5", ink: "#0f2c4a",
      art: shape("M0 190L200 246V280H0Z", "#fff") + '<g transform="rotate(16 96 186)"><ellipse cx="92" cy="184" rx="56" ry="26" fill="#0f2c4a"/><ellipse cx="92" cy="196" rx="48" ry="14" fill="#fff"/>' + dot(146, 172, 18, "#0f2c4a") + dot(150, 169, 4, "#fff") + shape("M160 170l22 7-22 7z", "#ff9d2e") + "</g>" + shape("M34 128q18-16 36 0l12-9v18l-12-9q-18 16-36 0z", "#ff7a59")
    },
    {
      slug: "dragon-flight", title: "Dragon Flight", section: "runs", call: "796.1 DRA",
      blurb: "Take a winged dragon through canyon arches and past waterfalls, catching gems on the way.",
      details: { Players: TURNS, Controls: "Drag anywhere, or arrow keys" },
      color: "#7a1f2b", ink: "#ffd9a0",
      art: shape("M0 280V150l26-18 22 60 10 88zM200 280V134l-24 16-24 70-6 60z", "#4a0f1c") + shape("M100 170Q70 110 22 130q24 14 26 42 24-10 52 24zM100 170q30-60 78-40-24 14-26 42-24-10-52 24z", "#3fae6b") + line("M100 214Q104 250 134 246", "#2b8a55", 9) + shape("M130 234l20 10-16 14z", "#ffd9a0") + '<ellipse cx="100" cy="192" rx="21" ry="32" fill="#2b8a55"/><ellipse cx="100" cy="198" rx="12" ry="22" fill="#ffd9a0"/>' + shape("M84 144l-8-24 18 14zM116 144l8-24-18 14z", "#ffd9a0") + dot(100, 150, 21, "#3fae6b") + '<ellipse cx="100" cy="162" rx="16" ry="10" fill="#7fd694"/>' + dot(91, 146, 4, "#2a0a10") + dot(109, 146, 4, "#2a0a10") + dot(95, 161, 2, "#2a0a10") + dot(105, 161, 2, "#2a0a10")
    },
    {
      slug: "bunny-garden-hop", title: "Bunny Garden Hop", section: "runs", call: "796.4 BUN",
      blurb: "Hop the fences, dodge the watering cans and pick carrots as the seasons change.",
      details: { Players: TURNS, Controls: HOP },
      color: "#9ad06a", ink: "#1f3d12",
      art: shape("M0 232H200V280H0Z", "#5f9a3b") + '<ellipse cx="82" cy="132" rx="10" ry="34" fill="#fff"/><ellipse cx="112" cy="132" rx="10" ry="34" fill="#fff"/><ellipse cx="82" cy="136" rx="4" ry="22" fill="#ffb3c1"/><ellipse cx="112" cy="136" rx="4" ry="22" fill="#ffb3c1"/>' + dot(97, 186, 36, "#fff") + dot(84, 180, 4, "#1f3d12") + dot(110, 180, 4, "#1f3d12") + dot(97, 192, 5, "#ff8fa3") + shape("M150 216h24l-12 50z", "#ff8a2a") + line("M162 214l-9-16M162 214v-20M162 214l9-16", "#2b6b2b", 5)
    },
    {
      slug: "ocean-surfer", title: "Ocean Surfer", section: "runs", call: "797.3 SUR",
      blurb: "Ride rolling waves, scoop up shells and duck when the gulls come in low.",
      details: { Players: TURNS, Controls: "Drag to steer, second finger or Down to duck" },
      color: "#ffd166", ink: "#073b4c",
      art: dot(152, 126, 24, "#ff7a59") + shape("M0 214Q40 120 116 152q-34 6-28 38 40 44 112 20V280H0Z", "#1597b8") + shape("M0 250q50-28 100-4t100-6V280H0Z", "#0c6d8a") + '<ellipse cx="124" cy="206" rx="44" ry="8" transform="rotate(12 124 206)" fill="#fff"/>' + line("M118 200l6-22 18 8M124 178l-14 10", "#073b4c", 8) + dot(126, 164, 9, "#073b4c")
    },
    {
      slug: "space-cat-runner", title: "Space Cat Runner", section: "runs", call: "796.4 SPA",
      blurb: "Float-jump along a neon space station, dodge repair robots and snack on fish treats.",
      details: { Players: TURNS, Controls: HOP },
      color: "#2b1055", ink: "#ff9df5",
      art: line("M0 280L82 214M200 280L118 214M0 236L70 206M200 236L130 206", "#21d4fd", 4) + dot(100, 168, 54, "#ffffff2b") + shape("M66 128l16 18h36l16-18v44q0 32-34 32t-34-32z", "#ffb03a") + dot(86, 168, 5, "#2b1055") + dot(114, 168, 5, "#2b1055") + shape("M94 180h12l-6 7z", "#d1495b") + line("M50 176h20M130 176h20", "#fff", 3) + star(34, 116, 8, "#fff") + star(168, 112, 6, "#fff")
    },
    {
      slug: "desert-camel-trek", title: "Desert Camel Trek", section: "runs", call: "796.5 CAM",
      blurb: "Cross the shimmering dunes, find water and mind the cacti when the sandstorm blows in.",
      details: { Players: TURNS, Controls: HOP },
      color: "#e07a3f", ink: "#fff3d9",
      art: dot(48, 122, 20, "#ffe08a") + shape("M0 222Q70 180 130 218T200 206V280H0Z", "#f2b65a") + shape("M46 230v-46q4-22 22-24 12-26 26 2 12-24 26 4 10 10 14 0v-30h26v14h-12v28q-4 22-22 20v32h-10v-30H58v30z", "#6b3418") + line("M182 232v-34M182 220h-12v-12", "#2f7d4f", 9)
    },
    {
      slug: "snow-sled-race", title: "Snow Sled Race", section: "runs", call: "796.9 SLE",
      blurb: "Race down the mountain past snowmen and pines. Two sleds can run at once, side by side.",
      details: { Players: "1, or 2 side by side", Controls: STEER },
      color: "#1f4e8c", ink: "#e6f3ff",
      art: shape("M0 200L60 112l40 56 34-40 66 80V280H0Z", "#5f93cc") + shape("M0 216L200 256V280H0Z", "#fff") + '<g transform="rotate(11 100 210)">' + bar(56, 194, 88, 13, "#e23b3b", 5) + line("M52 222h92q14 0 14-16M74 208v12M126 208v12", "#7a3b1d", 6) + bar(82, 164, 30, 32, "#ffc93f", 9) + dot(97, 152, 13, "#ffd9b8") + shape("M84 148q13-22 26 0z", "#e23b3b") + "</g>"
    },
    {
      slug: "jungle-swing", title: "Jungle Swing", section: "runs", call: "796.4 JUN",
      blurb: "Catch a vine, time your release and swing through the canopy for bananas.",
      details: { Players: TURNS, Controls: "Tap or Space to let go" },
      color: "#0f5b3a", ink: "#ffe45c",
      art: line("M150 80Q140 140 104 172", "#8fcf5a", 6) + shape("M0 84q40 26 20 66Q0 130 0 84zM200 180q-46 6-44 58 30-6 44-20z", "#2f9c5a") + line("M104 172L88 200M80 226q-34 8-26 34", "#6b3f1d", 9) + dot(82, 214, 24, "#6b3f1d") + dot(62, 206, 8, "#6b3f1d") + dot(102, 206, 8, "#6b3f1d") + dot(82, 218, 15, "#f0c793") + dot(76, 214, 3, "#2b1608") + dot(88, 214, 3, "#2b1608") + line("M138 240q22 4 30-22", "#ffe45c", 11)
    },

    {
      slug: "islas-farm", title: "Isla's Farm", section: "worlds", call: "910 FAR",
      blurb: "Spend gentle days on Isla's 3D farm: let 23 named animals out, feed them, lead them home at sunset, then have supper and go to bed in Isla's cosy farmhouse. Earn up to five stars a day.",
      details: { Players: "1", Ages: "7 and up", Controls: "Keyboard and mouse, or touch", Saves: "Automatically, in this browser" },
      color: "#8fd3f2", ink: "#4a2413",
      art: dot(162, 122, 17, "#ffd23f") + shape("M0 214q60-34 120-12t80-8V280H0Z", "#86cf5c") + shape("M34 226v-58l40-36 40 36v58z", "#c8402f") + line("M26 174l48-43 48 43", "#6d4a3a", 9) + bar(58, 186, 32, 40, "#fffaf0", 3) + line("M60 188l28 36M88 188l-28 36", "#c8402f", 4) + shape("M118 280q18-46 40-54l22-4q-20 24-16 58z", "#ecd09a") + line("M0 246h112M0 262h112M14 236v44M50 236v44M86 236v44", "#fffaf0", 6)
    },
    {
      slug: "star-catcher-3d", title: "Star Catcher 3D", section: "worlds", call: "910 STA",
      blurb: "Pilot a ship through a deep star field. Gems are precious, space rocks are not.",
      details: { Players: TURNS, Controls: STEER },
      color: "#0a0a23", ink: "#c7d2ff",
      art: [[30, 96], [172, 96], [24, 262], [180, 256], [8, 176], [194, 170]].map(([x, y]) => line(`M${100 + (x - 100) * .55} ${170 + (y - 170) * .55}L${x} ${y}`, "#4b57b8", 3)).join("") + star(62, 134, 13, "#ffd23f") + star(146, 126, 9, "#ffd23f") + shape("M148 200l10 12-10 15-10-15z", "#6fe3ff") + shape("M100 186l40 62-40-14-40 14z", "#ff5d73") + shape("M100 186l12 52-12-4-12 4z", "#fff")
    },
    {
      slug: "reef-rescue", title: "Reef Rescue", section: "worlds", call: "910 REE",
      blurb: "Swim a coral reef, gather pearls and lead lost sea friends home past the jellyfish.",
      details: { Players: TURNS, Controls: STEER },
      color: "#067a87", ink: "#fff0c2",
      art: line("M28 280V228M28 250l-16-18M28 244l18-20M172 280V214M172 246l-18-20M172 236l16-18", "#ff7a6b", 10) + '<ellipse cx="96" cy="178" rx="42" ry="32" fill="#2f8f4e"/>' + shape("M70 178l14-18h24l14 18-14 18H84z", "#86cf6a") + dot(148, 170, 15, "#a6dd84") + dot(153, 166, 3, "#0b3b2e") + shape("M118 204l22 28-34-20zM72 204l-24 22 6-32zM112 150l24-22-34 14z", "#a6dd84") + dot(48, 122, 8, "#fff") + dot(66, 108, 5, "#fff")
    },
    {
      slug: "moon-rover", title: "Moon Rover", section: "worlds", call: "910 MOO",
      blurb: "Roll across the lunar dust, mine crystals and keep your battery charged.",
      details: { Players: TURNS, Controls: STEER },
      color: "#d9d6cf", ink: "#24222b",
      art: dot(154, 116, 22, "#3f86c9") + shape("M140 110q14-12 24 0t10 14q-20 6-34-14z", "#5cb574") + shape("M0 226Q100 204 200 226V280H0Z", "#9b978e") + '<ellipse cx="160" cy="254" rx="26" ry="8" fill="#7d796f"/>' + bar(44, 176, 86, 30, "#f0b429", 6) + line("M64 176V146H92", "#24222b", 6) + bar(88, 136, 24, 18, "#24222b", 4) + [58, 88, 118].map(x => dot(x, 216, 15, "#24222b") + dot(x, 216, 6, "#d9d6cf")).join("") + shape("M168 196l12 20-12 26-12-26z", "#a45cff")
    },
    {
      slug: "sky-islands", title: "Sky Islands", section: "worlds", call: "910 SKY",
      blurb: "Glide between floating islands, collect rainbow tokens and steer clear of storms.",
      details: { Players: TURNS, Controls: STEER },
      color: "#6fb7ff", ink: "#10264d",
      art: shape("M16 206h84q-10 52-42 62-32-10-42-62z", "#8a5a3c") + shape("M12 206q46-22 92 0v8H12z", "#4fae55") + shape("M130 158h58q-8 34-29 42-21-8-29-42z", "#8a5a3c") + shape("M126 158q33-16 66 0v6h-66z", "#4fae55") + shape("M40 134Q92 84 140 126 92 118 40 134z", "#ff5d73") + line("M58 128l32 38 30-44", "#10264d", 3) + dot(90, 168, 8, "#10264d")
    },
    {
      slug: "crystal-breakout", title: "Crystal Breakout", section: "worlds", call: "910 CRY",
      blurb: "Towers of glowing crystal, one energy ball and a paddle to keep it alive.",
      details: { Players: TURNS, Controls: STEER },
      color: "#0e4d64", ink: "#b8fff2",
      art: grid(4, 3, (c, r) => {
        const x = 22 + c * 40, y = 108 + r * 32, tones = [["#ff7ac6", "#c23f8d"], ["#ffd23f", "#c7921a"], ["#5ef2d6", "#22a88f"]][r];
        return shape(`M${x} ${y}h34l-6-9h-34z`, "#ffffff88") + bar(x, y, 34, 18, tones[(c + r) % 3 ? 0 : 1]);
      }) + dot(126, 218, 11, "#fff") + shape("M62 246h76l10 16H52z", "#b8fff2")
    },

    {
      slug: "memory-match", title: "Memory Match", section: "puzzles", call: "793.7 MEM",
      blurb: "Turn over two cards at a time and remember what you saw. Up to 18 pairs.",
      details: { Players: TURNS, Controls: "Tap or click" },
      color: "#ffb8a1", ink: "#4a1426",
      art: grid(3, 3, (c, r) => {
        const x = 24 + c * 54, y = 92 + r * 60, open = (c === 0 && r === 1) || (c === 2 && r === 0);
        return bar(x, y, 44, 52, open ? "#fff" : "#b3304f", 6) + (open ? star(x + 22, y + 27, 15, "#f5a31f") : dot(x + 22, y + 26, 8, "#d9617a"));
      })
    },
    {
      slug: "glow-sequence", title: "Glow Sequence", section: "puzzles", call: "793.7 GLO",
      blurb: "Watch the lights, then play them back. The pattern gets longer every time.",
      details: { Players: TURNS, Controls: "Tap, or number keys" },
      color: "#1c1c1f", ink: "#ffffff",
      art: bar(28, 112, 68, 68, "#7a2030", 14) + bar(104, 112, 68, 68, "#ffe45c", 14) + bar(28, 188, 68, 68, "#1d4f86", 14) + bar(104, 188, 68, 68, "#1f6b43", 14)
    },
    {
      slug: "constellation-trail", title: "Constellation Trail", section: "puzzles", call: "793.7 CON",
      blurb: "Find the numbered stars in order and join them up before the clock runs out.",
      details: { Players: TURNS, Controls: "Tap or click" },
      color: "#31456b", ink: "#f3e9c6",
      art: line("M34 236L62 172L112 194L134 138L172 116", "#a9bbe0", 3) + [[34, 236, 11], [62, 172, 15], [112, 194, 12], [134, 138, 17], [172, 116, 11]].map(([x, y, r]) => star(x, y, r, "#fff2b0")).join("") + [[160, 220], [84, 122], [142, 250], [22, 130]].map(([x, y]) => dot(x, y, 2.5, "#a9bbe0")).join("")
    },
    {
      slug: "galaxy-sort", title: "Galaxy Sort", section: "puzzles", call: "793.7 GAL",
      blurb: "Read the clue and pick the right thing in space. The questions suit your age.",
      details: { Players: TURNS, Controls: "Tap or click" },
      color: "#b9a5ff", ink: "#25124f",
      art: [18, 76, 134].map(x => bar(x, 210, 48, 52, "#25124f", 6)).join("") + star(42, 170, 21, "#ffe45c") + dot(100, 146, 19, "#ff7a59") + line("M72 154Q100 162 128 136", "#25124f", 5) + shape("M144 160q26-14 32 10 2 24-20 20-22-6-12-30z", "#6d5b8c") + star(42, 236, 9, "#b9a5ff") + dot(100, 236, 9, "#b9a5ff") + shape("M150 228h16l4 10-10 8-12-6z", "#b9a5ff")
    },
    {
      slug: "brain-sprint", title: "Brain Sprint", section: "puzzles", call: "793.7 BRA",
      blurb: "Quick sums, words and patterns against the clock. Mistakes are fine, so keep going.",
      details: { Players: TURNS, Controls: "Tap or click" },
      color: "#f6e04b", ink: "#1b1b1b",
      art: bar(88, 96, 24, 18, "#1b1b1b", 4) + dot(100, 190, 72, "#1b1b1b") + dot(100, 190, 58, "#fff") + shape("M108 144l-34 52h24l-8 40 36-54h-24z", "#e23b3b")
    },

    {
      slug: "reverse-speech", title: "Reverse Speech", section: "friends", call: "793.7 REV",
      blurb: "Say a word and hear it backwards. A friend copies the gibberish, then the game flips their recording to see if it turns back into the word.",
      details: { Players: "1 to 8, one device", Length: "1 to 5 rounds", Needs: "A microphone" },
      color: "#1a0b3b", ink: "#ff7be3",
      cover: "cover.svg"
    },
    {
      slug: "who-am-i", title: "Who Am I?", section: "friends", call: "155 WHO",
      blurb: "A short quiz about how you do things. Colour in your five stars, then compare with everyone else.",
      details: { Players: "1 to 4", Controls: "Tap or click" },
      color: "#fff0c9", ink: "#7a2e0e",
      art: [["#ff5d73", 100, 118], ["#ffb03a", 158, 164], ["#2fa866", 136, 234], ["#3c7dff", 64, 234], ["#9a5cff", 42, 164]].map(([f, x, y]) => star(x, y, 25, f)).join("") + line("M88 170q2-14 14-14t13 13q0 10-13 14v8", "#7a2e0e", 7) + dot(102, 206, 5, "#7a2e0e")
    },
    {
      slug: "feelings-detective", title: "Feelings Detective", section: "friends", call: "152.4 FEE",
      blurb: "Read the clue, work out how someone feels and think about what would help.",
      details: { Players: TURNS, Controls: "Tap or click" },
      color: "#2f6f8f", ink: "#ffeccc",
      art: line("M124 212L166 258", "#3b2314", 18) + dot(90, 172, 62, "#3b2314") + dot(90, 172, 50, "#ffd766") + dot(72, 162, 6, "#3b2314") + dot(108, 162, 6, "#3b2314") + line("M66 184q24 24 48 0", "#3b2314", 6)
    },
    {
      slug: "would-you-rather", title: "Would You Rather", section: "friends", call: "793.7 WOU",
      blurb: "Funny, tricky and thoughtful choices, with a surprise reveal about you at the end.",
      details: { Players: TURNS, Controls: "Tap or click" },
      color: "#ff8fb3", ink: "#3a0d2b",
      art: line("M100 268V140", "#6b2c1a", 10) + shape("M96 118h66l20 17-20 17H96z", "#fff") + shape("M104 168H38l-20 17 20 17h66z", "#3a0d2b") + dot(130, 135, 7, "#ff5d73") + dot(70, 185, 7, "#ffe45c") + shape("M60 268q40-20 80 0v12H60z", "#d15f86")
    },
    {
      slug: "guess-my-star", title: "Guess My Star", section: "friends", call: "793.7 GUE",
      blurb: "Predict what someone else will pick, then find out how well you know them.",
      details: { Players: "2 to 4", Ages: "8 and up", Controls: "Tap or click" },
      color: "#3d1f6e", ink: "#ffd86b",
      art: dot(100, 172, 62, "#8d6bd6") + dot(78, 146, 14, "#c9b3ff") + star(104, 180, 30, "#ffd86b") + shape("M52 228h96l16 36H36z", "#1f0e3d")
    },

    {
      slug: "choose-your-adventure", title: "Choose Your Adventure", section: "quiet", call: "813 CHO",
      blurb: "A mysterious signal, an old lighthouse and a story that goes wherever you send it.",
      details: { Players: TURNS, Controls: "Tap or click" },
      color: "#1f5c57", ink: "#ffe3b0",
      art: shape("M112 128L20 104v44z", "#ffe3b05c") + shape("M100 144h28l10 92H90z", "#f4efe2") + shape("M97 170h34l3 22H94zM92 214h44l2 22H90z", "#d1452f") + bar(102, 118, 24, 26, "#ffd23f", 3) + shape("M98 118l16-16 16 16z", "#d1452f") + shape("M0 236q100-30 200 0V280H0Z", "#0f3532")
    },
    {
      slug: "calm-star", title: "Calm Star", section: "quiet", call: "158.1 CAL",
      blurb: "A star that grows and shrinks. Breathe along with it for three, six or nine rounds.",
      details: { Players: "1", Controls: "Just watch" },
      color: "#cfe3f7", ink: "#2b4a75",
      art: dot(100, 178, 84, "#bcd6f1") + dot(100, 178, 62, "#a3c5ea") + star(100, 180, 46, "#fff6cf")
    },
    {
      slug: "kindness-quest", title: "Kindness Quest", section: "quiet", call: "177.7 KIN",
      blurb: "Small kind missions to do away from the screen. Come back and grow your streak.",
      details: { Players: TURNS, Ages: "5 to 11", Controls: "Tap or click" },
      color: "#d6402f", ink: "#fff4e0",
      art: shape("M100 250C20 194 30 118 72 118q20 0 28 22 8-22 28-22c42 0 52 76-28 132z", "#fff4e0") + line("M72 176l20 22 38-44", "#d6402f", 11)
    },
    {
      slug: "future-me", title: "Future Me", section: "quiet", call: "331.7 FUT",
      blurb: "Pick what interests you and see which hobbies and careers might fit.",
      details: { Players: "1", Ages: "12 and up", Controls: "Tap or click" },
      color: "#f2f0e6", ink: "#1b3a8a",
      art: shape("M74 280L94 160h12l20 120z", "#1b3a8a") + line("M96 208Q60 190 40 136M104 208Q142 190 162 136M100 170V116", "#1b3a8a", 9) + dot(38, 128, 17, "#ff7a59") + star(100, 112, 21, "#f5b81f") + bar(148, 110, 32, 32, "#2fa866", 6)
    }
  ];
})();
