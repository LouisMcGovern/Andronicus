/* Summit: match words with their translations and climb before the sun goes down.
 * window.AndSummit.mount(panel, ctx) -> { render, stop }
 *   ctx = { level, course, lang(), words(), same(a, b), pick(key, n, count), avatar(), signedIn(),
 *           load(), save(state), award(points), goal(name, n), haptic(pattern) }
 */
(function () {
  "use strict";
  var el = window.AndPairs.el;

  var DAY = 75; // seconds of daylight
  var STEP = 40; // metres for a match, before the rhythm bonus
  var SLIP = 30;
  /* Real mountains, with their real heights in metres. */
  var PEAKS = [
    [501, "Great Sugar Loaf", "Great Sugar Loaf", "Wicklow", "Wicklow"],
    [764, "Croagh Patrick", "Croagh Patrick", "Mayo", "Mayo"],
    [1038, "Carrauntoohil", "Carrauntoohil", "highest in Ireland", "le toit de l'Irlande"],
    [1424, "Grand Ballon", "Grand Ballon", "highest in the Vosges", "le sommet des Vosges"],
    [1910, "Mont Ventoux", "Mont Ventoux", "Provence", "Provence"],
    [2706, "Monte Cinto", "Monte Cinto", "highest in Corsica", "le sommet de la Corse"],
    [3967, "Eiger", "Eiger", "Switzerland", "Suisse"],
    [4478, "Matterhorn", "Cervin", "Switzerland and Italy", "Suisse et Italie"],
    [4806, "Mont Blanc", "Mont Blanc", "highest in the Alps", "le toit des Alpes"],
    [5895, "Kilimanjaro", "Kilimandjaro", "highest in Africa", "le toit de l'Afrique"],
    [6961, "Aconcagua", "Aconcagua", "highest in the Americas", "le toit des Amériques"],
    [8849, "Everest", "Everest", "highest in the world", "le toit du monde"],
  ];

  var TXT = {
    en: {
      title: "Summit", intro: "Match the pairs to climb. You have until sunset.",
      rule1: "Every right pair takes you up {n} m, and more when you keep a rhythm.",
      rule2: "A mistake makes you slip {n} m.", rule3: "Ten in a row and the sun waits five seconds.",
      go: "Start climbing", best: "Your best", none: "No climb yet", next: "Next summit", m: "{n} m",
      row: "{n} in a row", waits: "The sun waits: +5 s", passed: "{p} passed!", over: "Sunset!",
      reached: "You climbed to {n} m", higher: "Higher than {p}", record: "New personal best", first: "First climb done",
      toGo: "{n} m to {p}", all: "Every summit in the world is below you.", pairs: "pairs", rowBest: "best run", acc: "right first time",
      pts: "+{n} points", sign: "Sign in to keep your points.", revise: "Words to look at again", again: "Climb again", list: "The summits",
    },
    fr: {
      title: "Le sommet", intro: "Associe les paires pour grimper. Tu as jusqu'au coucher du soleil.",
      rule1: "Chaque bonne paire te fait monter de {n} m, et davantage si tu gardes le rythme.",
      rule2: "Une erreur te fait glisser de {n} m.", rule3: "Dix d'affilée, et le soleil t'attend cinq secondes.",
      go: "Commencer l'ascension", best: "Ton record", none: "Pas encore d'ascension", next: "Prochain sommet", m: "{n} m",
      row: "{n} d'affilée", waits: "Le soleil t'attend : +5 s", passed: "{p} dépassé !", over: "Le soleil est couché !",
      reached: "Tu es monté à {n} m", higher: "Dernier sommet dépassé : {p}", record: "Nouveau record", first: "Première ascension",
      toGo: "{p} dans {n} m", all: "Tous les sommets du monde sont sous tes pieds.", pairs: "paires", rowBest: "meilleure série", acc: "du premier coup",
      pts: "+{n} points", sign: "Connecte-toi pour garder tes points.", revise: "Mots à revoir", again: "Remonter", list: "Les sommets",
    },
  };

  function mount(panel, ctx) {
    var root = el("div", "sm");
    panel.appendChild(root);
    var run = null;

    function fr() {
      return ctx.lang() === "fr";
    }
    function t(k, v) {
      var s = TXT[fr() ? "fr" : "en"][k];
      Object.keys(v || {}).forEach(function (x) {
        s = s.replace("{" + x + "}", v[x]);
      });
      return s;
    }
    function num(n) {
      return Math.round(n).toLocaleString(fr() ? "fr-FR" : "en-GB");
    }
    function peakName(p) {
      return fr() ? p[2] : p[1];
    }
    function below(h) {
      return PEAKS.filter(function (p) {
        return p[0] <= h;
      }).pop();
    }
    function above(h) {
      return PEAKS.find(function (p) {
        return p[0] > h;
      });
    }
    function state() {
      return ctx.load() || { best: 0, runs: 0 };
    }

    function view(at) {
      var v = el("div", "sm-view");
      var me = el("span", "sm-me");
      me.innerHTML = window.AndAvatar ? window.AndAvatar.svg(ctx.avatar() || {}) : "";
      v.appendChild(me);
      v._me = me;
      v._pano = window.AndScenes ? window.AndScenes.panorama(v, "ascent", { at: at / 1000, ease: 4 }) : null;
      return v;
    }

    /* ---------- before the climb ---------- */
    function lobby() {
      stop();
      root.innerHTML = "";
      var st = state();
      var card = el("div", "sm-card");
      var v = view(st.best || 0);
      card.appendChild(v);
      var body = el("div", "sm-body sm-lobby");
      var left = el("div", "sm-lobby__main");
      left.appendChild(el("h3", "g3-title", t("title")));
      left.appendChild(el("p", "g3-lead", t("intro")));
      var ul = el("ul", "g3-rules");
      ul.appendChild(el("li", null, t("rule1", { n: STEP })));
      ul.appendChild(el("li", null, t("rule2", { n: SLIP })));
      ul.appendChild(el("li", null, t("rule3")));
      left.appendChild(ul);
      var go = el("button", "g3-btn", t("go"));
      go.addEventListener("click", play);
      left.appendChild(go);
      body.appendChild(left);
      body.appendChild(ladder(st.best || 0));
      card.appendChild(body);
      root.appendChild(card);
    }

    function ladder(best) {
      var box = el("div", "sm-ladder");
      var head = el("p", "sm-ladder__best");
      head.appendChild(el("span", null, best ? t("best") : t("none")));
      if (best) head.appendChild(el("strong", null, t("m", { n: num(best) })));
      box.appendChild(head);
      var ol = el("ol", "sm-ladder__list");
      var next = above(best);
      PEAKS.slice().reverse().forEach(function (p) {
        var li = el("li", p[0] <= best ? "is-done" : p === next ? "is-next" : "");
        var n = el("span", "sm-ladder__name", peakName(p));
        n.appendChild(el("small", null, fr() ? p[4] : p[3]));
        li.appendChild(n);
        li.appendChild(el("span", "sm-ladder__m", t("m", { n: num(p[0]) })));
        ol.appendChild(li);
      });
      box.appendChild(ol);
      setTimeout(function () {
        var li = ol.querySelector(".is-next");
        if (li) ol.scrollTop = li.offsetTop - ol.clientHeight / 2;
      }, 0);
      return box;
    }

    /* ---------- the climb ---------- */
    function play() {
      stop();
      window.scrollTo({ top: 0, behavior: "instant" });
      root.innerHTML = "";
      var r = { h: 0, left: DAY, combo: 0, top: 0, ok: 0, slips: 0, missed: {}, order: [], queue: [], tick: 0, last: performance.now() };
      run = r;
      var words = ctx.words().filter(function (w) {
        return w.en.length <= 24 && w.fr.length <= 26;
      });
      var card = el("div", "sm-card is-playing");
      var v = view(0);
      var hud = el("div", "sm-hud");
      var height = el("strong", "sm-hud__h", t("m", { n: "0" }));
      var goal = el("span", "sm-hud__goal");
      hud.appendChild(height);
      hud.appendChild(goal);
      v.appendChild(hud);
      var comboEl = el("span", "sm-combo");
      v.appendChild(comboEl);
      var sun = el("div", "sm-sun");
      var fill = el("i");
      sun.appendChild(fill);
      var clock = el("span", "sm-clock", String(DAY));
      v.appendChild(clock);
      card.appendChild(v);
      card.appendChild(sun);

      function draw() {
        height.textContent = t("m", { n: num(r.h) });
        var nx = above(r.h);
        goal.textContent = nx ? t("toGo", { n: num(nx[0] - r.h), p: peakName(nx) }) : t("all");
        comboEl.textContent = r.combo >= 3 ? t("row", { n: r.combo }) : "";
        comboEl.classList.toggle("is-on", r.combo >= 3);
        if (v._pano) v._pano.go(r.h / 1000);
      }
      function flash(text, cls) {
        var f = el("span", "sm-flash " + (cls || ""), text);
        v.appendChild(f);
        setTimeout(function () {
          f.remove();
        }, 1700);
      }
      function climb(m) {
        var before = below(r.h);
        r.h = Math.max(0, r.h + m);
        var now = below(r.h);
        if (m > 0 && now && now !== before && (r.peak || 0) < now[0]) {
          r.peak = now[0];
          flash(t("passed", { p: peakName(now) }), "is-peak");
        }
        var me = v._me;
        if (me.animate) {
          me.animate(
            m > 0
              ? [{ transform: "translate(-50%, -100%)" }, { transform: "translate(-40%, -128%) rotate(6deg)" }, { transform: "translate(-50%, -100%)" }]
              : [{ transform: "translate(-50%, -100%)" }, { transform: "translate(-74%, -80%) rotate(-16deg)" }, { transform: "translate(-50%, -100%)" }],
            { duration: m > 0 ? 330 : 480, easing: "ease-out" }
          );
        }
        draw();
      }
      function next(on) {
        for (var guard = 0; guard < 60; guard += 1) {
          if (!r.queue.length) {
            r.queue = ctx.pick("summit|" + ctx.level, words.length, Math.min(10, words.length)).map(function (i) {
              return words[i];
            });
          }
          // A word can't share the board with another that means the same thing.
          var at = r.queue.findIndex(function (w) {
            return !on.some(function (p) {
              return p.w.key === w.key || ctx.same(p.w, w);
            });
          });
          if (at < 0) {
            r.queue = r.queue.slice(1);
            continue;
          }
          var w = r.queue.splice(at, 1)[0];
          return { id: w.key, a: w.en, b: w.fr, w: w };
        }
        return null;
      }
      var board = window.AndPairs.board({
        rows: 5,
        next: next,
        ok: function (pair, cell) {
          r.ok += 1;
          r.combo += 1;
          r.top = Math.max(r.top, r.combo);
          climb(STEP + Math.min(60, (r.combo - 1) * 4));
          ctx.haptic(6);
          if (window.AndScenes && r.combo % 5 === 0) window.AndScenes.burst("peak", cell, 1);
          if (r.combo % 10 === 0) {
            r.left = Math.min(DAY, r.left + 5);
            flash(t("waits"));
          }
        },
        bad: function (a, b) {
          r.combo = 0;
          r.slips += 1;
          [a, b].forEach(function (p) {
            if (!r.missed[p.id]) r.order.push(p.w);
            r.missed[p.id] = true;
          });
          climb(-SLIP);
          ctx.haptic([12, 40, 12]);
        },
      });
      r.board = board;
      card.appendChild(board.node);
      root.appendChild(card);
      draw();

      r.tick = setInterval(function () {
        var now = performance.now();
        var dt = Math.min(1, (now - r.last) / 1000);
        r.last = now;
        if (document.hidden) return;
        if (!panel.offsetParent) return stop(true);
        r.left -= dt;
        var f = Math.max(0, r.left / DAY);
        fill.style.width = f * 100 + "%";
        clock.textContent = String(Math.max(0, Math.ceil(r.left)));
        clock.classList.toggle("is-low", r.left < 11);
        if (v._pano && v._pano.mode) v._pano.mode(1 - f);
        if (r.left <= 0) finish(r, card, flash);
      }, 100);
    }

    function finish(r, card, flash) {
      clearInterval(r.tick);
      r.board.stop();
      flash(t("over"), "is-peak");
      setTimeout(function () {
        if (run !== r) return;
        run = null;
        result(r);
      }, 1300);
    }

    function result(r) {
      var st = state();
      var record = r.h > (st.best || 0);
      var first = !st.runs;
      var pts = Math.floor(r.ok / 4) + (record && !first ? 5 : 0);
      ctx.save({ best: Math.max(st.best || 0, Math.round(r.h)), runs: (st.runs || 0) + 1 });
      var kept = pts > 0 && ctx.award(pts);
      if (r.ok >= 5) ctx.goal("summit", 1);
      root.innerHTML = "";
      var card = el("div", "sm-card");
      card.appendChild(view(r.h));
      var body = el("div", "sm-body sm-result");
      if (record && r.h) body.appendChild(el("p", "g3-badge", t(first ? "first" : "record")));
      body.appendChild(el("h3", "g3-title", t("reached", { n: num(r.h) })));
      var b = below(r.h);
      var a = above(r.h);
      body.appendChild(el("p", "g3-lead", (b ? t("higher", { p: peakName(b) }) + ". " : "") + (a ? t("toGo", { n: num(a[0] - r.h), p: peakName(a) }) + "." : t("all"))));
      var row = el("div", "g3-stats");
      [[r.ok, t("pairs")], [r.top, t("rowBest")], [(r.ok + r.slips ? Math.round((r.ok / (r.ok + r.slips)) * 100) : 0) + " %", t("acc")]].forEach(function (x) {
        var s = el("div");
        s.appendChild(el("strong", null, String(x[0])));
        s.appendChild(el("span", null, x[1]));
        row.appendChild(s);
      });
      body.appendChild(row);
      if (pts) body.appendChild(el("p", "g3-pts", t("pts", { n: pts }) + (kept ? "" : ". " + t("sign"))));
      if (r.order.length) {
        body.appendChild(el("p", "g3-sub", t("revise")));
        var ul = el("ul", "g3-words");
        r.order.slice(0, 8).forEach(function (w) {
          var li = el("li");
          li.appendChild(el("strong", null, w.en));
          li.appendChild(el("span", null, w.fr));
          ul.appendChild(li);
        });
        body.appendChild(ul);
      }
      var btns = el("div", "g3-btns");
      var again = el("button", "g3-btn", t("again"));
      again.addEventListener("click", play);
      var list = el("button", "g3-btn g3-btn--plain", t("list"));
      list.addEventListener("click", lobby);
      btns.appendChild(again);
      btns.appendChild(list);
      body.appendChild(btns);
      card.appendChild(body);
      root.appendChild(card);
      if (record && window.AndScenes) window.AndScenes.shower("peak");
    }

    function stop(toLobby) {
      if (run) {
        clearInterval(run.tick);
        if (run.board) run.board.stop();
        run = null;
      }
      if (toLobby) lobby();
    }

    document.addEventListener("keydown", function (e) {
      if (!run || !panel.offsetParent || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[1-5]$/.test(e.key)) {
        e.preventDefault();
        run.board.key(Number(e.key));
      }
    });

    lobby();
    return {
      render: function () {
        if (!run) lobby();
      },
      stop: stop,
    };
  }

  window.AndSummit = { mount: mount };
})();
