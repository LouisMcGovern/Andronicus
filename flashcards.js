/* Flashcards: short rounds of twelve, with spaced repetition.
 *
 * A card you know comes back after 1 day, then 3, 7, 16 and 35. A card you miss comes back in the
 * same round, a few cards later, until you know it. Each round takes the cards that are due first,
 * then new ones in the order of the theme.
 *
 * window.AndFlash.mount(panel, ctx) -> { render(), openDeck(name) }
 *   ctx = { level, course, decks: { name: [{ front, back, ex }] }, t(key, vars), lang(),
 *           label(deckName), hub(): saved learning data or null, save(), result(ok, deckName), done(summary) }
 */
(function () {
  "use strict";

  var ROUND = 12;
  var GAPS = [0, 1, 3, 7, 16, 35]; // days before a card in box n is due again
  var SAVED = "__saved_cards__";
  var DAY = 86400000;

  var ICON = {
    hear: '<path d="M4 9.4v5.2h3.6l5 4.1V5.3l-5 4.1z"/><path d="M16 9.2a4 4 0 0 1 0 5.6M18.6 6.6a7.7 7.7 0 0 1 0 10.8"/>',
    keep: '<path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4.2L6 21V4.500a1 1 0 0 1 1-1z"/>',
    swap: '<path d="M4 8.500h14.500M15 5l3.5 3.500L15 12M20 15.500H5.500M9 12l-3.5 3.500L9 19"/>',
    down: '<path d="M6 9.500l6 6 6-6"/>',
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + "</svg>";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (tag === "button") e.type = "button";
    return e;
  }
  function calm() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function mount(panel, ctx) {
    var t = ctx.t;
    var names = Object.keys(ctx.decks);
    var deck = names[0];
    var queue = [];
    var total = 0;
    var known = 0;
    var firstTry = 0;
    var missed = {};
    var flipped = false;
    var busy = false;
    var picking = false;
    var guestBoxes = null;
    var root = el("div", "fcx");
    panel.innerHTML = "";
    panel.appendChild(root);

    /* ---------- what the student knows ---------- */
    var GUEST_KEY = "andronicus_flash|" + ctx.level;
    function boxes() {
      var hub = ctx.hub();
      if (hub) {
        if (!hub.flashBoxes || typeof hub.flashBoxes !== "object") hub.flashBoxes = {};
        if (!hub.flashBoxes[ctx.level]) hub.flashBoxes[ctx.level] = {};
        return hub.flashBoxes[ctx.level];
      }
      if (!guestBoxes) {
        try {
          guestBoxes = JSON.parse(localStorage.getItem(GUEST_KEY) || "{}") || {};
        } catch (e) {
          guestBoxes = {};
        }
      }
      return guestBoxes;
    }
    function saveBoxes() {
      if (ctx.hub()) return ctx.save();
      try {
        localStorage.setItem(GUEST_KEY, JSON.stringify(guestBoxes || {}));
      } catch (e) {}
    }
    function today() {
      return Math.floor(Date.now() / DAY);
    }
    function boxOf(card) {
      var b = boxes()[card.front];
      return Array.isArray(b) ? b : [0, 0];
    }
    function cardsOf(name) {
      if (name !== SAVED) return ctx.decks[name] || [];
      var hub = ctx.hub();
      return ((hub && hub.savedFlashcards) || [])
        .filter(function (c) {
          return c.level === ctx.level;
        })
        .map(function (c) {
          return { front: c.front, back: c.back, ex: c.ex, deck: c.deck };
        });
    }
    function learnt(name) {
      return cardsOf(name).filter(function (c) {
        return boxOf(c)[0] > 0;
      }).length;
    }

    function start(name) {
      deck = name && cardsOf(name).length ? name : cardsOf(deck).length ? deck : names[0];
      var day = today();
      var due = [];
      var fresh = [];
      var later = [];
      cardsOf(deck).forEach(function (c) {
        var b = boxOf(c);
        if (!b[0]) fresh.push(c);
        else if (b[1] <= day) due.push(c);
        else later.push(c);
      });
      due.sort(function (a, b) {
        return boxOf(a)[1] - boxOf(b)[1];
      });
      later.sort(function (a, b) {
        return boxOf(a)[1] - boxOf(b)[1];
      });
      // At most two thirds reviews, so there is always something new while the theme lasts.
      var reviews = due.slice(0, fresh.length ? Math.max(8, ROUND - fresh.length) : ROUND);
      queue = reviews.concat(fresh).slice(0, ROUND);
      if (queue.length < ROUND) queue = queue.concat(later.slice(0, ROUND - queue.length));
      queue = queue.slice();
      total = queue.length;
      known = 0;
      firstTry = 0;
      missed = {};
      flipped = false;
      picking = false;
      render();
    }

    /* ---------- drawing ---------- */
    function render() {
      root.innerHTML = "";
      root.appendChild(topBar());
      if (picking) root.appendChild(picker());
      else if (!queue.length) root.appendChild(result());
      else {
        root.appendChild(progress());
        root.appendChild(stage());
      }
    }

    function topBar() {
      var bar = el("div", "fcx-top");
      var pick = el("button", "fcx-theme");
      pick.setAttribute("aria-expanded", String(picking));
      var txt = el("span", "fcx-theme__txt");
      txt.appendChild(el("strong", null, ctx.label(deck)));
      txt.appendChild(el("small", null, t("fcx_learnt", { n: learnt(deck), t: cardsOf(deck).length })));
      pick.appendChild(txt);
      pick.insertAdjacentHTML("beforeend", icon("down"));
      pick.addEventListener("click", function () {
        picking = !picking;
        render();
      });
      bar.appendChild(pick);
      var swap = el("button", "fcx-swap");
      swap.innerHTML = icon("swap");
      swap.appendChild(el("span", null, frontFirst() ? t("fcx_dir_a") : t("fcx_dir_b")));
      swap.setAttribute("aria-label", t("fcx_swap"));
      swap.addEventListener("click", function () {
        try {
          localStorage.setItem("andronicus_flash_dir", frontFirst() ? "back" : "front");
        } catch (e) {}
        flipped = false;
        render();
      });
      bar.appendChild(swap);
      return bar;
    }
    function frontFirst() {
      try {
        return localStorage.getItem("andronicus_flash_dir") !== "back";
      } catch (e) {
        return true;
      }
    }

    function picker() {
      var grid = el("div", "fcx-picker");
      var list = names.slice();
      if (cardsOf(SAVED).length) list.unshift(SAVED);
      list.forEach(function (name) {
        var n = cardsOf(name).length;
        if (!n) return;
        var got = learnt(name);
        var b = el("button", "fcx-deck" + (name === deck ? " is-on" : ""));
        b.appendChild(el("strong", null, ctx.label(name)));
        b.appendChild(el("small", null, got + " / " + n));
        var line = el("span", "fcx-deck__bar");
        var fill = el("i");
        fill.style.width = Math.round((got / n) * 100) + "%";
        line.appendChild(fill);
        b.appendChild(line);
        b.addEventListener("click", function () {
          start(name);
        });
        grid.appendChild(b);
      });
      return grid;
    }

    function progress() {
      var p = el("div", "fcx-progress");
      p.setAttribute("role", "progressbar");
      p.setAttribute("aria-valuemin", "0");
      p.setAttribute("aria-valuemax", String(total));
      p.setAttribute("aria-valuenow", String(known));
      for (var i = 0; i < total; i += 1) p.appendChild(el("i", i < known ? "is-on" : ""));
      return p;
    }

    function tidy(text) {
      return String(text).replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
    }
    function example(ex) {
      var p = el("p", "fcx-ex");
      tidy(ex)
        .split(/(\[[^\]]+\])/)
        .forEach(function (bit) {
          if (bit.charAt(0) === "[") p.appendChild(el("mark", null, bit.slice(1, -1)));
          else p.appendChild(document.createTextNode(bit));
        });
      return p;
    }
    function hearBtn(text) {
      if (!window.AndVoice || !window.AndVoice.natural(ctx.course)) return null;
      var b = el("button", "fcx-hear");
      b.innerHTML = icon("hear");
      b.setAttribute("aria-label", t("vq_hear"));
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        window.AndVoice.say(String(text).split("/")[0].replace(/\([^)]*\)|\[|\]|…/g, ""), ctx.course);
      });
      return b;
    }
    function isKept(card) {
      var hub = ctx.hub();
      return !!(hub && (hub.savedFlashcards || []).some(function (c) {
        return c.level === ctx.level && c.front === card.front && c.back === card.back;
      }));
    }

    var cardEl = null;
    function stage() {
      var card = queue[0];
      var wrap = el("div", "fcx-stage");
      wrap.appendChild(el("span", "fcx-under fcx-under--2"));
      wrap.appendChild(el("span", "fcx-under fcx-under--1"));
      cardEl = el("div", "fcx-card" + (flipped ? " is-flipped" : ""));
      cardEl.tabIndex = 0;
      cardEl.setAttribute("role", "button");
      cardEl.setAttribute("aria-label", t("fcx_flip"));
      var inner = el("div", "fcx-card__in");
      var learnSide = el("div", "fcx-face");
      learnSide.appendChild(el("p", "fcx-word", tidy(card.front)));
      var h = hearBtn(card.front);
      if (h) learnSide.appendChild(h);
      var ownSide = el("div", "fcx-face");
      ownSide.appendChild(el("p", "fcx-word", tidy(card.back)));
      // The sentence belongs with the answer, whichever way round the cards are.
      var a = frontFirst() ? learnSide : ownSide;
      var b = frontFirst() ? ownSide : learnSide;
      a.classList.add("fcx-face--a");
      b.classList.add("fcx-face--b");
      if (missed[card.front]) a.insertBefore(el("span", "fcx-again", t("fcx_back_again")), a.firstChild);
      if (card.ex) b.appendChild(example(card.ex));
      inner.appendChild(a);
      inner.appendChild(b);
      cardEl.appendChild(inner);
      if (ctx.hub()) {
        var keep = el("button", "fcx-keep" + (isKept(card) ? " is-on" : ""));
        keep.innerHTML = icon("keep");
        keep.setAttribute("aria-label", t(isKept(card) ? "flashcard_bookmark_remove" : "flashcard_bookmark_add"));
        keep.setAttribute("aria-pressed", String(isKept(card)));
        keep.addEventListener("click", function (e) {
          e.stopPropagation();
          toggleKeep(card);
          keep.classList.toggle("is-on", isKept(card));
          keep.setAttribute("aria-pressed", String(isKept(card)));
        });
        wrap.appendChild(keep);
      }
      bindCard(cardEl);
      wrap.appendChild(cardEl);
      var hints = el("div", "fcx-actions");
      var no = el("button", "fcx-btn fcx-btn--no", t("flashcard_again"));
      var show = el("button", "fcx-btn fcx-btn--show", t("fcx_flip"));
      var yes = el("button", "fcx-btn fcx-btn--yes", t("flashcard_got_it"));
      no.addEventListener("click", function () {
        grade(false);
      });
      yes.addEventListener("click", function () {
        grade(true);
      });
      show.addEventListener("click", flip);
      hints.appendChild(no);
      hints.appendChild(show);
      hints.appendChild(yes);
      hints.classList.toggle("is-ready", flipped);
      var out = el("div", "fcx-play");
      out.appendChild(wrap);
      out.appendChild(hints);
      return out;
    }

    function toggleKeep(card) {
      var hub = ctx.hub();
      if (!hub) return;
      var list = hub.savedFlashcards || (hub.savedFlashcards = []);
      if (isKept(card)) {
        hub.savedFlashcards = list.filter(function (c) {
          return !(c.level === ctx.level && c.front === card.front && c.back === card.back);
        });
      } else list.push({ level: ctx.level, deck: card.deck || deck, front: card.front, back: card.back, ex: card.ex || "" });
      ctx.save();
    }

    function flip() {
      if (busy || !cardEl) return;
      flipped = !flipped;
      cardEl.classList.toggle("is-flipped", flipped);
      root.querySelector(".fcx-actions").classList.toggle("is-ready", flipped);
    }

    /* Drag the card right (I know it) or left (again). A short tap turns it over. */
    function bindCard(node) {
      var x0 = 0, y0 = 0, dx = 0, on = false, moved = false;
      node.addEventListener("pointerdown", function (e) {
        if (busy || e.target.closest("button")) return;
        on = true;
        moved = false;
        x0 = e.clientX;
        y0 = e.clientY;
        dx = 0;
      });
      node.addEventListener("pointermove", function (e) {
        if (!on) return;
        dx = e.clientX - x0;
        if (!moved && Math.abs(dx) < 10) return;
        if (!moved && Math.abs(e.clientY - y0) > Math.abs(dx)) {
          on = false;
          return;
        }
        if (!moved) {
          moved = true;
          try {
            node.setPointerCapture(e.pointerId);
          } catch (err) {}
          node.classList.add("is-held");
        }
        if (flipped) {
          node.style.transform = "translateX(" + dx + "px) rotate(" + dx * 0.035 + "deg)";
          node.style.setProperty("--yes", String(Math.max(0, Math.min(1, dx / 110))));
          node.style.setProperty("--no", String(Math.max(0, Math.min(1, -dx / 110))));
        }
      });
      function end(e) {
        if (!on) return;
        on = false;
        node.classList.remove("is-held");
        if (moved && flipped && Math.abs(dx) > 90) return grade(dx > 0);
        node.style.transform = "";
        node.style.setProperty("--yes", "0");
        node.style.setProperty("--no", "0");
        if ((!moved || !flipped) && e.type === "pointerup") flip();
      }
      node.addEventListener("pointerup", end);
      node.addEventListener("pointercancel", end);
    }

    function grade(ok) {
      if (busy || !queue.length) return;
      if (!flipped) return flip();
      busy = true;
      var card = queue.shift();
      var b = boxOf(card);
      var again = !!missed[card.front];
      var day = today();
      if (ok) {
        // A card missed earlier in the round starts again at the bottom, and is due tomorrow.
        var box = again ? 1 : Math.min(GAPS.length - 1, b[1] > day ? b[0] : b[0] + 1);
        boxes()[card.front] = [Math.max(1, box), day + GAPS[Math.max(1, box)]];
        known += 1;
        if (!again) firstTry += 1;
      } else {
        missed[card.front] = true;
        boxes()[card.front] = [0, 0];
        queue.splice(Math.min(3, queue.length), 0, card);
      }
      if (!ok || !again) ctx.result(ok, card.deck || deck);
      saveBoxes();
      try {
        if (navigator.vibrate) navigator.vibrate(ok ? 8 : [10, 40, 10]);
      } catch (e) {}
      if (ok && window.AndScenes) window.AndScenes.burst("fire", cardEl, 1);
      flipped = false;
      function next() {
        busy = false;
        if (!queue.length) {
          ctx.done({ correct: firstTry, wrong: total - firstTry, total: total, topic: deck });
          if (window.AndScenes && panel.offsetParent) window.AndScenes.shower("fire");
        }
        render();
        if (cardEl && queue.length && panel.offsetParent) cardEl.focus({ preventScroll: true });
      }
      if (calm() || !cardEl.animate) return next();
      var from = cardEl.style.transform || "none";
      var out = cardEl.animate(
        [
          { transform: from, opacity: 1 },
          { transform: "translate(" + (ok ? 60 : -60) + "vw, " + (ok ? -6 : 8) + "vh) rotate(" + (ok ? 16 : -14) + "deg)", opacity: 0 },
        ],
        { duration: 330, easing: "cubic-bezier(0.5, 0, 0.85, 0.5)", fill: "forwards" }
      );
      out.onfinish = next;
    }

    function result() {
      var r = el("div", "fcx-result");
      if (!total) {
        r.appendChild(el("h3", null, t("flashcard_empty_deck")));
        return r;
      }
      r.appendChild(el("p", "fcx-result__big", firstTry + " / " + total));
      r.appendChild(el("h3", null, t(firstTry === total ? "fcx_done_perfect" : "fcx_done")));
      r.appendChild(el("p", null, t("fcx_done_text")));
      var hard = Object.keys(missed);
      if (hard.length) {
        var list = el("ul", "fcx-hard");
        cardsOf(deck).forEach(function (c) {
          if (!missed[c.front]) return;
          var li = el("li");
          li.appendChild(el("strong", null, c.front));
          li.appendChild(el("span", null, tidy(c.back)));
          list.appendChild(li);
        });
        r.appendChild(el("p", "fcx-hard__title", t("fcx_hard")));
        r.appendChild(list);
      }
      var row = el("div", "fcx-actions is-end");
      var go = el("button", "fcx-btn fcx-btn--show", t("fcx_next"));
      go.addEventListener("click", function () {
        start(deck);
      });
      var other = el("button", "fcx-btn fcx-btn--plain", t("fcx_other"));
      other.addEventListener("click", function () {
        picking = true;
        render();
      });
      row.appendChild(go);
      row.appendChild(other);
      r.appendChild(row);
      return r;
    }

    document.addEventListener("keydown", function (e) {
      if (!panel.offsetParent || picking || e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = (e.target && e.target.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      if (!queue.length) return;
      if (e.key === " " || e.key === "Enter") {
        if (tag === "BUTTON") return;
        e.preventDefault();
        flip();
      } else if (e.key === "ArrowRight" || e.key === "2") {
        e.preventDefault();
        grade(true);
      } else if (e.key === "ArrowLeft" || e.key === "1") {
        e.preventDefault();
        grade(false);
      }
    });

    start(names[0]);
    return {
      render: function () {
        if (!busy) render();
      },
      /** The signed-in student changed: start again from what this person knows. */
      reload: function () {
        guestBoxes = null;
        if (!busy) start(deck);
      },
      openDeck: function (name) {
        start(name);
      },
    };
  }

  window.AndFlash = { mount: mount, SAVED: SAVED };
})();
