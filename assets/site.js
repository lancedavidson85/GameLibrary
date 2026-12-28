(() => {
  "use strict";
  const games = window.GAMES || [];
  const shelves = document.getElementById("shelves");
  const find = document.getElementById("find");
  const found = document.getElementById("found");
  const card = document.getElementById("card");
  const STORE = "gameLibrary.loans";
  const STAMPS = 3;
  const TILTS = [-5, 3, -2];
  const TALL = [1, 0.94, 0.98, 0.92, 0.96];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const boxes = new Map();
  let selected = games[0];
  let leaving = false;

  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const url = g => `games/${g.slug}/`;

  function loans() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
  }
  function lend(g) {
    const all = loans();
    const mine = (all[g.slug] = all[g.slug] || { count: 0, dates: [] });
    mine.count++;
    mine.dates = [...mine.dates, Date.now()].slice(-STAMPS);
    try { localStorage.setItem(STORE, JSON.stringify(all)); } catch { /* storage blocked: play anyway */ }
    return mine;
  }

  function slip(loan, fresh) {
    const list = el("ol");
    for (let i = 0; i < STAMPS; i++) {
      const cell = el("li");
      if (loan.dates[i]) {
        const d = new Date(loan.dates[i]);
        const stamp = el("time", {
          dateTime: d.toISOString(),
          textContent: d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "2-digit" })
        });
        stamp.style.setProperty("--r", TILTS[(loan.count - loan.dates.length + i) % TILTS.length] + "deg");
        if (fresh && i === loan.dates.length - 1) stamp.className = "fresh";
        cell.append(stamp);
      }
      list.append(cell);
    }
    const heading = loan.count ? `Played ${loan.count} time${loan.count === 1 ? "" : "s"}` : "Not played yet";
    return el("div", { className: "slip" }, el("h3", { textContent: heading }), list);
  }

  function renderCard() {
    const g = selected;
    if (!g) return;
    const facts = el("dl", { className: "facts" });
    for (const [name, value] of Object.entries(g.details || {})) {
      facts.append(el("div", {}, el("dt", { textContent: name }), el("dd", { textContent: value })));
    }
    const play = el("a", { className: "play", href: url(g) }, "Play", el("span", { textContent: ` ${g.title}` }));
    play.setAttribute("aria-label", `Play ${g.title}`);
    play.addEventListener("click", e => borrow(e, g));
    card.replaceChildren(
      el("div", { className: "call", textContent: g.call }),
      el("h2", { textContent: g.title }),
      el("p", { textContent: g.blurb }),
      facts,
      play,
      slip(loans()[g.slug] || { count: 0, dates: [] })
    );
  }

  function borrow(e, g) {
    if (leaving) return e.preventDefault();
    card.querySelector(".slip").replaceWith(slip(lend(g), true));
    const stampHidden = !card.querySelector(".slip").offsetParent;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches || stampHidden) return;
    // Hold the page just long enough for the stamp to land.
    e.preventDefault();
    leaving = true;
    setTimeout(() => { location.href = url(g); }, 520);
  }

  function label(box, g) {
    const on = g === selected;
    box.setAttribute("aria-pressed", String(on));
    box.setAttribute("aria-label", on ? `${g.title}, off the shelf. Press to play` : `Take ${g.title} off the shelf`);
  }
  function select(g) {
    selected = g;
    boxes.forEach(label);
    renderCard();
  }
  /* Boxes widen as they open, so wait for that before bringing one fully into view. */
  function reveal(g, block = "nearest") {
    setTimeout(() => {
      if (g === selected) boxes.get(g).scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block, inline: "center" });
    }, calm.matches ? 0 : 620);
  }

  function makeCover(g) {
    const cover = el("span", { className: "face cover" });
    if (g.cover) cover.append(el("img", { src: url(g) + g.cover, alt: "" }));
    else {
      if (g.art) cover.innerHTML = `<svg viewBox="0 0 200 280" aria-hidden="true">${g.art}</svg>`;
      cover.append(el("b", { textContent: g.title }));
    }
    return cover;
  }
  function makeBox(g, i) {
    const spine = el("span", { className: "face spine" },
      el("b", { textContent: g.title }), el("small", { textContent: g.call }));
    const box = el("button", { className: "box", type: "button" }, el("span", { className: "solid" }, spine, makeCover(g)));
    box.style.setProperty("--c", g.color);
    box.style.setProperty("--on", g.ink);
    box.style.setProperty("--tall", TALL[i % TALL.length]);
    box.style.setProperty("--len", Math.max(9, g.title.length));
    boxes.set(g, box);
    label(box, g);
    box.addEventListener("click", () => {
      if (g !== selected) { select(g); reveal(g); }
      else card.querySelector(".play").click();
    });
    return box;
  }

  const units = (window.SECTIONS || []).map(section => {
    const mine = games.filter(g => g.section === section.id);
    const heading = el("h2", { className: "label", id: `s-${section.id}`, textContent: section.name });
    const shelf = el("div", { className: "shelf" }, ...mine.map(makeBox));
    const node = el("section", { className: "unit" }, shelf, el("div", { className: "board" }, heading));
    node.style.setProperty("--n", mine.length);
    node.setAttribute("aria-labelledby", heading.id);
    shelves.append(node);
    return { node, section, mine };
  });

  const visible = () => games.filter(g => !boxes.get(g).hidden);
  function filter() {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const { node, section, mine } of units) {
      let any = false;
      for (const g of mine) {
        const text = `${g.title} ${g.blurb} ${section.name}`.toLowerCase();
        const hit = words.every(w => text.includes(w));
        boxes.get(g).hidden = !hit;
        any = any || hit;
      }
      node.hidden = !any;
    }
    const left = visible();
    if (!words.length) found.textContent = `${games.length} games`;
    else if (left.length) found.textContent = `${left.length} of ${games.length} games`;
    else found.textContent = "Nothing here by that name. Try another word.";
    if (left.length && !left.includes(selected)) select(left[0]);
  }
  find.addEventListener("input", filter);
  document.getElementById("surprise").addEventListener("click", () => {
    const choices = visible().filter(g => g !== selected);
    if (!choices.length) return;
    const g = choices[Math.floor(Math.random() * choices.length)];
    select(g);
    reveal(g, "center");
  });

  filter();
  renderCard();
  addEventListener("pageshow", e => { if (e.persisted) { leaving = false; renderCard(); } });
})();
