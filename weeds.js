/* Weeds: one word in the sentence is wrong. Pull it out, plant the right one, and a flower grows.
 * Some sentences are perfectly fine, and saying so counts too.
 * window.AndWeeds.mount(panel, ctx) -> { render }   (same ctx as summit.js)
 */
(function () {
  "use strict";
  var el = window.AndPairs.el;
  var shuffle = window.AndPairs.shuffle;
  var ROUND = 8;

  var TXT = {
    en: {
      title: "Weeds", intro: "Each sentence may be hiding a mistake. Pull it out and plant the right word.",
      rule1: "Tap the word that's wrong.", rule2: "Choose what should grow in its place.", rule3: "Some sentences are fine. Don't pull up a flower!",
      go: "Into the garden", grown: "{n} flowers grown so far", grown1: "1 flower grown so far", find: "Which word doesn't belong?", none: "Nothing wrong here",
      plant: "What should grow here?", notThat: "Not that one, it belongs there.", look: "Look again: there is a weed in this one.", wasFine: "That sentence was fine.",
      there: "Here it is.", yes: "Well spotted!", fine: "Right, nothing to pull!", almost: "The right answer:", cont: "Continue",
      done: "{n} of 8 in full bloom", perfect: "The whole bed is in bloom!", pts: "+{n} points", bonus: "with +5 for a perfect bed", sign: "Sign in to keep your points.", again: "Another bed",
      revise: "Worth another look",
    },
    fr: {
      title: "Mauvaises herbes", intro: "Une erreur se cache peut-être dans chaque phrase. Arrache-la et plante le bon mot.",
      rule1: "Touche le mot qui ne va pas.", rule2: "Choisis ce qui doit pousser à sa place.", rule3: "Certaines phrases sont justes. N'arrache pas une fleur !",
      go: "Entrer dans le jardin", grown: "{n} fleurs déjà écloses", grown1: "1 fleur déjà éclose", find: "Quel mot n'est pas à sa place ?", none: "Il n'y a pas d'erreur",
      plant: "Que faut-il planter ici ?", notThat: "Pas celui-là, il est à sa place.", look: "Regarde bien : il y a une mauvaise herbe.", wasFine: "Cette phrase était juste.",
      there: "La voilà.", yes: "Bien vu !", fine: "Exact, rien à arracher !", almost: "La bonne réponse :", cont: "Continuer",
      done: "{n} sur 8 en pleine fleur", perfect: "Tout le massif est en fleur !", pts: "+{n} points", bonus: "dont +5 pour un massif parfait", sign: "Connecte-toi pour garder tes points.", again: "Un autre massif",
      revise: "À revoir",
    },
  };

  /* ---------- the sentences ---------- */
  var cache = {};
  function sentences(course, level) {
    var key = course + level;
    if (cache[key]) return cache[key];
    cache[key] = window.ANDRONICUS_WEEDS[course][level]
      .trim()
      .split("\n")
      .map(function (line) {
        var p = line.split(" ## ");
        var m = p[0].match(/^(.*?)\{([^}]+)\}(.*)$/);
        if (!m) return { before: p[0], weed: "", after: "", why: { en: p[1], fr: p[2] } };
        var o = m[2].split("|");
        return { before: m[1], weed: o[0], right: o[1], others: o.slice(2), after: m[3], why: { en: p[1], fr: p[2] } };
      });
    return cache[key];
  }
  /** [{ t, weed, glue }]: glue = no space before it (J' + ai). Punctuation on its own joins the word before. */
  function words(s) {
    var out = [];
    [[s.before, false], [s.weed, true], [s.after, false]].forEach(function (part) {
      part[0].split(/(\s+)/).forEach(function (bit) {
        if (!bit) return;
        if (/^\s+$/.test(bit)) {
          out.push(null);
          return;
        }
        var glue = out.length > 0 && out[out.length - 1] !== null;
        if (/^[?!:;.,»]+$/.test(bit)) {
          while (out[out.length - 1] === null) out.pop();
          if (out.length) {
            out[out.length - 1].tail = (out[out.length - 1].tail || "") + (/[?!:;»]/.test(bit) && !glue ? "\u00a0" : "") + bit;
            return;
          }
        }
        out.push({ t: bit, weed: part[1], glue: glue });
      });
    });
    return out.filter(Boolean);
  }

  /* ---------- flowers: drawn petal by petal ---------- */
  var uid = 0;
  var KINDS = [
    { n: 5, w: 0.98, l: 15, c: ["#f4707d", "#c92f45"], eye: "#3a2430", ring: 9 }, // poppy
    { n: 8, w: 0.6, l: 18, c: ["#fbc1d8", "#e06a9d"], eye: "#e9bf52", ring: 7 }, // cosmos
    { n: 15, w: 0.27, l: 18, c: ["#ffffff", "#dfe4f4"], eye: "#e9bf52", ring: 9 }, // daisy
    { n: 11, w: 0.36, l: 16, c: ["#8b97ee", "#4452bd"], eye: "#33307e", ring: 9 }, // cornflower
    { n: 6, w: 0.72, l: 17, c: ["#dcb0ee", "#9a56bd"], eye: "#f0d46a", ring: 6 }, // anemone
  ];
  /** how: 2 in full bloom, 1 a bud, 0 only leaves */
  function flower(i, how) {
    var k = KINDS[i % KINDS.length];
    uid += 1;
    var id = "wd" + uid;
    var H = [66, 52, 74, 58, 70, 49, 63, 56][i % 8] * (how === 2 ? 1 : how ? 0.72 : 0.4);
    var lean = [-5, 4, 2, -3, 6, -4, 3, -2][i % 8];
    var top = 110 - H;
    var x = 32 + lean;
    var s =
      '<svg viewBox="0 0 64 112" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="50%" cy="100%" r="105%"><stop offset="0" stop-color="' + k.c[1] + '"/><stop offset="0.75" stop-color="' + k.c[0] + '"/></radialGradient></defs>' +
      '<path class="wd-stem" pathLength="1" d="M32 112 C' + (32 - lean) + " " + (112 - H * 0.45) + " " + x + " " + (top + H * 0.35) + " " + x + " " + top + '"/>' +
      '<path class="wd-leaf" d="M32 ' + (110 - H * 0.22) + " c-9 -2 -14 -9 -16 -17 c9 1 15 7 16 17z" + '"/><path class="wd-leaf" d="M32 ' + (110 - H * 0.36) + " c8 -2 13 -8 14 -15 c-8 1 -13 6 -14 15z" + '"/>';
    if (how === 2) {
      s += '<g class="wd-bloom" style="transform-origin:' + x + "px " + top + 'px">';
      for (var p = 0; p < k.n; p += 1) {
        var w = k.l * k.w;
        var a = (360 / k.n) * p + ((i * 17 + p * 7) % 9) - 4;
        s +=
          '<path transform="rotate(' + a + " " + x + " " + top + ')" fill="url(#' + id + ')" stroke="' + k.c[1] + '" stroke-opacity="0.35" stroke-width="0.6" d="M' + x + " " + top +
          " c" + -w * 0.55 + " " + -k.l * 0.35 + " " + -w * 0.72 + " " + -k.l * 0.9 + " " + -w * 0.2 + " " + -k.l + " q" + w * 0.2 + " " + k.l * 0.1 + " " + w * 0.4 + " 0 c" + w * 0.52 + " " + k.l * 0.1 + " " + w * 0.35 + " " + k.l * 0.65 + " " + -w * 0.2 + " " + k.l + 'z"/>';
      }
      s += '<circle cx="' + x + '" cy="' + top + '" r="' + k.ring / 2 + '" fill="' + k.eye + '"/>';
      for (var d = 0; d < 9; d += 1) s += '<circle cx="' + (x + Math.cos(d * 0.7) * k.ring * 0.52) + '" cy="' + (top + Math.sin(d * 0.7) * k.ring * 0.52) + '" r="0.8" fill="' + k.eye + '" stroke="#fff" stroke-opacity="0.35" stroke-width="0.3"/>';
      s += "</g>";
    } else if (how === 1) {
      s += '<g class="wd-bloom" style="transform-origin:' + x + "px " + top + 'px"><path fill="' + k.c[0] + '" d="M' + x + " " + (top - 13) + " c5 4 6 9 0 14 c-6 -5 -5 -10 0 -14z" + '"/><path class="wd-leaf" d="M' + (x - 5) + " " + (top - 5) + " q5 10 10 0 q-1 8 -5 9 q-4 -1 -5 -9z" + '"/></g>';
    }
    return s + "</svg>";
  }
  var ROOTS =
    '<svg class="wd-roots" viewBox="0 0 60 34" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0 C29 12 31 20 28 34 M28 1 C22 8 14 10 9 22 M32 1 C38 9 47 9 51 21 M24 6 C20 14 21 20 17 29 M36 6 C39 15 38 20 43 30 M15 13 C10 14 6 15 2 14 M46 12 C50 13 54 14 58 12"/></svg>';

  function mount(panel, ctx) {
    var root = el("div", "wd");
    panel.appendChild(root);
    var playing = null;

    function t(k, v) {
      var s = TXT[ctx.lang() === "fr" ? "fr" : "en"][k];
      Object.keys(v || {}).forEach(function (x) {
        s = s.replace("{" + x + "}", v[x]);
      });
      return s;
    }
    function state() {
      return ctx.load() || { grown: 0, rounds: 0 };
    }
    function bed(r) {
      var b = el("div", "wd-bed");
      b.setAttribute("aria-hidden", "true");
      for (var i = 0; i < ROUND; i += 1) {
        var spot = el("span", "wd-spot" + (r && i === r.i && !r.over ? " is-now" : ""));
        if (r && r.grown[i] != null) spot.innerHTML = flower(i + r.seed, r.grown[i]);
        b.appendChild(spot);
      }
      return b;
    }

    function lobby() {
      playing = null;
      root.innerHTML = "";
      var st = state();
      var show = { i: 9, over: true, seed: st.rounds || 0, grown: [2, 2, 1, 2, 2, 2, 1, 2] };
      root.appendChild(bed(show));
      root.querySelector(".wd-bed").classList.add("is-still");
      var card = el("div", "wd-card");
      card.appendChild(el("h3", "g3-title", t("title")));
      card.appendChild(el("p", "g3-lead", t("intro")));
      var ul = el("ul", "g3-rules");
      ["rule1", "rule2", "rule3"].forEach(function (k) {
        ul.appendChild(el("li", null, t(k)));
      });
      card.appendChild(ul);
      var go = el("button", "g3-btn", t("go"));
      go.addEventListener("click", start);
      card.appendChild(go);
      if (st.grown) card.appendChild(el("p", "g3-note", st.grown === 1 ? t("grown1") : t("grown", { n: st.grown })));
      root.appendChild(card);
    }

    function start() {
      window.scrollTo({ top: 0, behavior: "instant" });
      var all = sentences(ctx.course, ctx.level);
      playing = {
        i: 0, grown: [], pts: 0, missed: [], over: false, seed: Math.floor(Math.random() * 5),
        list: ctx.pick("weeds|" + ctx.course + ctx.level, all.length, ROUND).map(function (i) {
          return all[i];
        }),
      };
      question();
    }

    function question() {
      var r = playing;
      var s = r.list[r.i];
      var slips = 0;
      var step = "find";
      root.innerHTML = "";
      var bedEl = bed(r);
      root.appendChild(bedEl);
      var card = el("div", "wd-card");
      var ask = el("p", "wd-ask", t("find"));
      card.appendChild(ask);
      var line = el("p", "wd-line");
      line.lang = ctx.course;
      var hole = null;
      var weeds = [];
      words(s).forEach(function (w) {
        if (!w.glue && line.childNodes.length) line.appendChild(document.createTextNode(" "));
        var b = el("button", "wd-word", w.t);
        b._weed = w.weed;
        if (w.weed) weeds.push(b);
        b.addEventListener("click", function () {
          tapWord(b);
        });
        line.appendChild(b);
        if (w.tail) line.appendChild(document.createTextNode(w.tail));
      });
      card.appendChild(line);
      var msg = el("p", "wd-msg");
      msg.setAttribute("aria-live", "polite");
      card.appendChild(msg);
      var tray = el("div", "wd-tray");
      var none = el("button", "g3-btn g3-btn--plain wd-none", t("none"));
      none.addEventListener("click", function () {
        if (step !== "find") return;
        if (!s.weed) return settle(true, t("fine"));
        slip(t("look"));
      });
      tray.appendChild(none);
      card.appendChild(tray);
      root.appendChild(card);
      r.keys = { find: none };

      function lock() {
        line.querySelectorAll(".wd-word").forEach(function (b) {
          b.disabled = true;
        });
      }
      function slip(text, btn) {
        slips += 1;
        ctx.haptic([12, 40, 12]);
        msg.textContent = text;
        msg.className = "wd-msg is-bad";
        if (btn) {
          btn.classList.add("is-shake");
          btn.disabled = true;
        }
        if (slips >= 2 && step === "find") {
          msg.textContent = t("there");
          pull();
        }
      }
      function tapWord(b) {
        if (step !== "find") return;
        if (!s.weed) {
          b.classList.add("is-shake");
          return settle(false, t("wasFine"));
        }
        if (b._weed) {
          if (!slips) {
            msg.textContent = t("yes");
            msg.className = "wd-msg is-ok";
          }
          ctx.haptic(8);
          return pull();
        }
        slip(t("notThat"), b);
      }

      /** The weed comes out of the ground, roots and all. */
      function pull() {
        step = "plant";
        lock();
        none.remove();
        hole = el("span", "wd-hole", "\u00a0");
        var box = line.getBoundingClientRect();
        var a = weeds[0].getBoundingClientRect();
        var ghost = el("span", "wd-pulled", s.weed);
        ghost.insertAdjacentHTML("beforeend", ROOTS);
        ghost.style.left = a.left - box.left + "px";
        ghost.style.top = a.top - box.top + "px";
        line.insertBefore(hole, weeds[0]);
        weeds.forEach(function (w, i) {
          if (i && w.previousSibling && w.previousSibling.nodeType === 3) w.previousSibling.remove();
          w.remove();
        });
        line.appendChild(ghost);
        setTimeout(function () {
          ghost.remove();
        }, 900);
        ask.textContent = t("plant");
        var opts = shuffle([s.right].concat(s.others));
        opts.forEach(function (o, i) {
          var b = el("button", "wd-seed");
          b.appendChild(el("span", "pb__key", String(i + 1)));
          b.appendChild(el("span", null, o));
          b.addEventListener("click", function () {
            plant(o, b);
          });
          tray.appendChild(b);
        });
      }
      function plant(o, b) {
        if (step !== "plant") return;
        var ok = o === s.right;
        tray.querySelectorAll(".wd-seed").forEach(function (x) {
          x.disabled = true;
          if (x.lastChild.textContent === s.right) x.classList.add("is-ok");
        });
        if (!ok) {
          b.classList.add("is-bad");
          slips += 1;
          ctx.haptic([12, 40, 12]);
        }
        hole.textContent = s.right;
        hole.classList.add(ok ? "is-ok" : "is-fixed");
        settle(ok, ok ? t("yes") : t("almost") + " " + s.right);
      }

      function settle(ok, text) {
        step = "done";
        lock();
        none.remove();
        var how = ok && !slips ? 2 : ok ? 1 : 0;
        r.grown[r.i] = how;
        r.pts += how;
        if (how < 2) r.missed.push(s);
        if (how === 2) ctx.haptic(8);
        msg.textContent = text;
        msg.className = "wd-msg " + (ok ? "is-ok" : "is-bad");
        var spot = bedEl.children[r.i];
        spot.innerHTML = flower(r.i + r.seed, how);
        spot.classList.add("is-growing");
        if (how === 2 && window.AndScenes) {
          setTimeout(function () {
            if (spot.isConnected) window.AndScenes.burst("meadow", spot, 1);
          }, 650);
        }
        card.appendChild(el("p", "wd-why", s.why[ctx.lang() === "fr" ? "fr" : "en"]));
        var go = el("button", "g3-btn wd-next", t("cont"));
        go.addEventListener("click", function () {
          if (playing !== r) return;
          r.i += 1;
          if (r.i >= r.list.length) finish();
          else question();
        });
        card.appendChild(go);
        go.focus({ preventScroll: true });
        if (go.getBoundingClientRect().bottom > window.innerHeight) go.scrollIntoView({ block: "end", behavior: "smooth" });
      }
    }

    function finish() {
      var r = playing;
      r.over = true;
      playing = null;
      var full = r.grown.filter(function (g) {
        return g === 2;
      }).length;
      var perfect = full === ROUND;
      var pts = r.pts + (perfect ? 5 : 0);
      var st = state();
      ctx.save({ grown: (st.grown || 0) + full, rounds: (st.rounds || 0) + 1 });
      var kept = pts > 0 && ctx.award(pts);
      ctx.goal("weeds", 1);
      root.innerHTML = "";
      root.appendChild(bed(r));
      var card = el("div", "wd-card wd-card--end");
      card.appendChild(el("h3", "g3-title", perfect ? t("perfect") : t("done", { n: full })));
      if (pts) card.appendChild(el("p", "g3-pts", t("pts", { n: pts }) + (perfect ? ", " + t("bonus") : "") + (kept ? "" : ". " + t("sign"))));
      if (r.missed.length) {
        card.appendChild(el("p", "g3-sub", t("revise")));
        var ul = el("ul", "wd-review");
        r.missed.forEach(function (s) {
          var li = el("li");
          var p = el("p");
          p.appendChild(document.createTextNode(s.before));
          if (s.weed) p.appendChild(el("mark", null, s.right));
          p.appendChild(document.createTextNode(s.after));
          li.appendChild(p);
          li.appendChild(el("small", null, s.why[ctx.lang() === "fr" ? "fr" : "en"]));
          ul.appendChild(li);
        });
        card.appendChild(ul);
      }
      var again = el("button", "g3-btn", t("again"));
      again.addEventListener("click", start);
      card.appendChild(again);
      root.appendChild(card);
      window.scrollTo({ top: 0, behavior: "instant" });
      if (full >= 6 && window.AndScenes) window.AndScenes.shower("meadow");
    }

    document.addEventListener("keydown", function (e) {
      if (!playing || !panel.offsetParent || !/^[1-3]$/.test(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
      var b = root.querySelectorAll(".wd-seed")[Number(e.key) - 1];
      if (b && !b.disabled) {
        e.preventDefault();
        b.click();
      }
    });

    lobby();
    return {
      render: function () {
        if (!playing) lobby();
      },
    };
  }

  window.AndWeeds = { mount: mount };
})();
