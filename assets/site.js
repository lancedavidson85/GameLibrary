(() => {
  "use strict";
  const games = window.GAMES || [];
  const shelf = document.getElementById("shelf");
  const card = document.getElementById("card");
  const STORE = "gameLibrary.loans";
  const STAMPS = 3;
  const PLACES = 8;
  const TILTS = [-5, 3, -2];
  const TALL = [1, 0.93, 0.98, 0.89, 0.95];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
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
    const play = el("a", { className: "play", href: url(g), textContent: `Play ${g.title}` });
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
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches) return;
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
    shelf.querySelectorAll(".box").forEach(b => label(b, games[b.dataset.i]));
    renderCard();
  }

  games.forEach((g, i) => {
    const cover = el("span", { className: "face cover" },
      g.cover ? el("img", { src: url(g) + g.cover, alt: "" }) : el("span", { textContent: g.title }));
    const spine = el("span", { className: "face spine" },
      el("b", { textContent: g.title }), el("small", { textContent: g.call }));
    const box = el("button", { className: "box", type: "button" }, el("span", { className: "solid" }, spine, cover));
    box.dataset.i = i;
    box.style.setProperty("--c", g.color);
    box.style.setProperty("--on", g.ink);
    box.style.setProperty("--tall", TALL[i % TALL.length]);
    label(box, g);
    box.addEventListener("click", () => {
      if (g !== selected) select(g);
      else card.querySelector(".play").click();
    });
    shelf.append(box);
  });

  // Empty places show where the next games will go, and disappear as the shelf fills.
  for (let i = games.length; i < PLACES; i++) {
    const gap = el("div", { className: "gap" }, el("span", { textContent: "Reserved" }));
    gap.setAttribute("aria-hidden", "true");
    gap.style.setProperty("--tall", TALL[i % TALL.length]);
    gap.style.setProperty("--w", [52, 64, 46, 58][i % 4] + "px");
    shelf.append(gap);
  }

  renderCard();
  addEventListener("pageshow", e => { if (e.persisted) { leaving = false; renderCard(); } });
})();
