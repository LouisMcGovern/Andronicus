/* Conversations: a short scene with one person. Choose the reply that fits, then play it again from memory.
 * window.AndTalk.mount(panel, ctx) -> { render }   (same ctx as summit.js)
 */
(function () {
  "use strict";
  var el = window.AndPairs.el;
  var shuffle = window.AndPairs.shuffle;

  var TXT = {
    en: {
      title: { en: "Dublin Stories", fr: "Strasbourg Stories" }, intro: "Real situations, one conversation at a time. Choose what you would say.",
      choose: "Choose your reply", memory: "From memory", memoryHint: "Put your reply together", scene: "Play the scene", replay: "Play it again",
      memoryGo: "Now from memory", memoryLock: "Finish the scene first", best: "{n} of 6 first time", notYet: "Not played yet", mem: "From memory: {n} of 6",
      again: "Try another reply.", wrongOrder: "Not quite in that order. Try again.", answer: "You could say:",
      doneAll: "Not a foot wrong!", done: "{n} of 6 right first time", pts: "+{n} points", sign: "Sign in to keep your points.", nothing: "Beat your best score here to earn more points.",
      keep: "Phrases to keep", others: "All the stories", you: "You",
    },
    fr: {
      title: { en: "Histoires de Dublin", fr: "Histoires de Strasbourg" }, intro: "De vraies situations, une conversation à la fois. Choisis ce que tu dirais.",
      choose: "Choisis ta réponse", memory: "De mémoire", memoryHint: "Reconstitue ta réponse", scene: "Jouer la scène", replay: "Rejouer la scène",
      memoryGo: "Maintenant, de mémoire", memoryLock: "Termine d'abord la scène", best: "{n} sur 6 du premier coup", notYet: "Pas encore jouée", mem: "De mémoire : {n} sur 6",
      again: "Essaie une autre réponse.", wrongOrder: "Pas tout à fait dans cet ordre. Réessaie.", answer: "Tu pouvais dire :",
      doneAll: "Un sans-faute !", done: "{n} sur 6 du premier coup", pts: "+{n} points", sign: "Connecte-toi pour garder tes points.", nothing: "Bats ton meilleur score ici pour gagner d'autres points.",
      keep: "Phrases à garder", others: "Toutes les histoires", you: "Toi",
    },
  };

  var BG = { fox: "#cfe0ea", cat: "#ecd3d6", dog: "#cfe0d6", rabbit: "#dcd6ee", bear: "#d5dde8", panda: "#e4d8e4", koala: "#d2e4e2", lion: "#d3dbee" };

  function calm() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function mount(panel, ctx) {
    var root = el("div", "tk");
    panel.appendChild(root);
    var scene = null;

    function fr() {
      return ctx.lang() === "fr";
    }
    function t(k, v) {
      var s = TXT[fr() ? "fr" : "en"][k];
      if (typeof s === "object") s = s[ctx.course];
      Object.keys(v || {}).forEach(function (x) {
        s = s.replace("{" + x + "}", v[x]);
      });
      return s;
    }
    /** French puts a space before ! ? : ; and it must never start a new line (or become a tile of its own). */
    function tidy(x) {
      return x.replace(/ ([!?:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
    }
    function both(pair) {
      return pair[fr() ? 1 : 0];
    }
    function stories() {
      return window.ANDRONICUS_TALK[ctx.course][ctx.level];
    }
    function face(av) {
      var f = el("span", "tk-face");
      f.innerHTML = window.AndAvatar.svg({ animal: av, bg: BG[av] || "#d5dde8" });
      return f;
    }
    function myFace(them) {
      var f = el("span", "tk-face");
      // Guests have no character yet: give them one that isn't the person they are talking to.
      f.innerHTML = window.AndAvatar.svg(ctx.avatar() || { animal: them === "fox" ? "rabbit" : "fox", bg: "#cfdcef" });
      return f;
    }

    /* ---------- the stories ---------- */
    function list() {
      if (scene) scene.dead = true;
      scene = null;
      root.innerHTML = "";
      var st = ctx.load() || {};
      var head = el("div", "tk-head");
      head.appendChild(el("h3", "g3-title", t("title")));
      head.appendChild(el("p", "g3-lead", t("intro")));
      root.appendChild(head);
      var grid = el("div", "tk-grid");
      stories().forEach(function (s) {
        var r = st[s.id] || {};
        var c = el("article", "tk-story" + (r.c === 6 && r.m === 6 ? " is-full" : ""));
        var top = el("div", "tk-story__top");
        top.appendChild(face(s.av));
        var tx = el("div");
        tx.appendChild(el("h4", null, both(s.title)));
        tx.appendChild(el("p", null, both(s.place)));
        top.appendChild(tx);
        c.appendChild(top);
        c.appendChild(el("p", "tk-story__best", r.c == null ? t("notYet") : t("best", { n: r.c }) + (r.m == null ? "" : ". " + t("mem", { n: r.m }))));
        var row = el("div", "g3-btns");
        var go = el("button", "g3-btn", r.c == null ? t("scene") : t("replay"));
        go.addEventListener("click", function () {
          play(s, false);
        });
        row.appendChild(go);
        var mem = el("button", "g3-btn g3-btn--plain", t("memory"));
        if (r.c == null) {
          mem.disabled = true;
          mem.title = t("memoryLock");
        }
        mem.addEventListener("click", function () {
          play(s, true);
        });
        row.appendChild(mem);
        c.appendChild(row);
        grid.appendChild(c);
      });
      root.appendChild(grid);
    }

    /* ---------- a scene ---------- */
    function play(s, memory) {
      if (scene) scene.dead = true;
      var me = { dead: false, i: 0, good: 0 };
      scene = me;
      window.scrollTo({ top: 0, behavior: "instant" });
      root.innerHTML = "";
      var box = el("div", "tk-chat");
      var top = el("div", "tk-chat__top");
      top.appendChild(face(s.av));
      var tx = el("div");
      tx.appendChild(el("strong", null, s.who));
      tx.appendChild(el("span", null, both(s.place)));
      top.appendChild(tx);
      var dots = el("div", "tk-dots");
      s.t.forEach(function () {
        dots.appendChild(el("i"));
      });
      top.appendChild(dots);
      box.appendChild(top);
      var log = el("div", "tk-log");
      log.setAttribute("aria-live", "polite");
      box.appendChild(log);
      var tray = el("div", "tk-tray");
      box.appendChild(tray);
      root.appendChild(box);

      function down() {
        log.scrollTo({ top: log.scrollHeight, behavior: calm() ? "auto" : "smooth" });
      }
      function bubble(text, mine) {
        var b = el("div", "tk-say" + (mine ? " is-me" : ""));
        b.appendChild(mine ? myFace(s.av) : face(s.av));
        var p = el("p", null, tidy(text));
        p.lang = ctx.course;
        b.appendChild(p);
        log.appendChild(b);
        down();
        return b;
      }
      function they(text, then) {
        if (calm()) {
          bubble(text);
          return then();
        }
        var b = bubble("");
        b.classList.add("is-typing");
        b.lastChild.innerHTML = "<i></i><i></i><i></i>";
        setTimeout(function () {
          if (me.dead) return;
          b.classList.remove("is-typing");
          b.lastChild.textContent = tidy(text);
          down();
          setTimeout(function () {
            if (!me.dead) then();
          }, 260);
        }, Math.min(1300, 450 + text.length * 11));
      }
      function next() {
        tray.innerHTML = "";
        if (me.i >= s.t.length) {
          return they(s.end, function () {
            setTimeout(function () {
              if (!me.dead) end(s, memory, me.good);
            }, 1100);
          });
        }
        var x = s.t[me.i];
        dots.children[me.i].className = "is-now";
        they(x[0], function () {
          if (memory) build(x);
          else choose(x);
          down();
        });
      }
      function said(x, first) {
        dots.children[me.i].className = first ? "is-ok" : "is-late";
        if (first) {
          me.good += 1;
          ctx.haptic(6);
        }
        me.i += 1;
        tray.innerHTML = "";
        var b = bubble(x[1], true);
        if (first && window.AndScenes) window.AndScenes.burst("town", b.lastChild, 0);
        setTimeout(function () {
          if (!me.dead) next();
        }, calm() ? 50 : 650);
      }

      function choose(x) {
        var tried = 0;
        tray.appendChild(el("p", "tk-ask", t("choose")));
        var opts = shuffle([{ t: x[1], ok: true }, { t: x[2][0], why: x[2] }, { t: x[3][0], why: x[3] }]);
        opts.forEach(function (o, i) {
          var b = el("button", "tk-reply");
          b.lang = ctx.course;
          b.appendChild(el("span", "pb__key", String(i + 1)));
          b.appendChild(el("span", "tk-reply__t", tidy(o.t)));
          b.addEventListener("click", function () {
            if (b.disabled) return;
            if (o.ok) {
              tray.querySelectorAll("button").forEach(function (k) {
                k.disabled = true;
              });
              b.classList.add("is-ok");
              setTimeout(function () {
                if (!me.dead) said(x, !tried);
              }, calm() ? 0 : 320);
              return;
            }
            tried += 1;
            b.disabled = true;
            b.classList.add("is-bad");
            b.appendChild(el("span", "tk-why", fr() ? o.why[2] : o.why[1]));
            ctx.haptic([12, 40, 12]);
            down();
          });
          tray.appendChild(b);
        });
      }

      /** From memory: the words of the reply, to put back in order. */
      function build(x) {
        var reply = tidy(x[1]);
        var want = reply.split(" ");
        var tries = 0;
        var picked = [];
        tray.appendChild(el("p", "tk-ask", t("memoryHint")));
        var line = el("div", "tk-line");
        var rack = el("div", "tk-rack");
        var note = el("p", "tk-note");
        note.setAttribute("aria-live", "polite");
        var tiles = want.map(function (w) {
          var b = el("button", "tk-tile", w);
          b.lang = ctx.course;
          b.addEventListener("click", function () {
            if (b.disabled) return;
            var at = picked.indexOf(b);
            if (at >= 0) {
              picked.splice(at, 1);
              rack.appendChild(b);
            } else {
              picked.push(b);
              line.appendChild(b);
            }
            line.classList.remove("is-bad");
            if (picked.length === want.length) check();
          });
          return b;
        });
        var mixed = shuffle(tiles.slice());
        if (want.length > 2) while (mixed.map(function (b) { return b.textContent; }).join(" ") === reply) shuffle(mixed);
        mixed.forEach(function (b) {
          rack.appendChild(b);
        });
        function check() {
          var ok = picked.map(function (b) { return b.textContent; }).join(" ") === reply;
          if (ok) {
            tiles.forEach(function (b) { b.disabled = true; });
            line.classList.add("is-ok");
            setTimeout(function () {
              if (!me.dead) said(x, !tries);
            }, calm() ? 0 : 420);
            return;
          }
          tries += 1;
          ctx.haptic([12, 40, 12]);
          line.classList.add("is-bad");
          note.textContent = tries > 1 ? t("answer") + " " + x[1] : t("wrongOrder");
        }
        tray.appendChild(line);
        tray.appendChild(rack);
        tray.appendChild(note);
      }
      next();
    }

    function end(s, memory, good) {
      var st = ctx.load() || {};
      var r = st[s.id] || {};
      var k = memory ? "m" : "c";
      // Only answers beyond your best score earn points, so replaying never farms them.
      var pts = Math.max(0, good - (r[k] || 0)) * 2;
      r[k] = Math.max(good, r[k] || 0);
      st[s.id] = r;
      ctx.save(st);
      var kept = pts > 0 && ctx.award(pts);
      ctx.goal("talk", 1);
      scene = null;
      root.innerHTML = "";
      var c = el("div", "tk-end");
      c.appendChild(face(s.av));
      c.appendChild(el("h3", "g3-title", good === 6 ? t("doneAll") : t("done", { n: good })));
      c.appendChild(el("p", pts ? "g3-pts" : "g3-note", pts ? t("pts", { n: pts }) + (kept ? "" : ". " + t("sign")) : t("nothing")));
      c.appendChild(el("p", "g3-sub", t("keep")));
      var ul = el("ul", "g3-words");
      s.keep.forEach(function (p) {
        var li = el("li");
        li.appendChild(el("strong", null, p[0]));
        li.appendChild(el("span", null, p[1]));
        ul.appendChild(li);
      });
      c.appendChild(ul);
      var row = el("div", "g3-btns");
      var go = el("button", "g3-btn", memory ? t("others") : t("memoryGo"));
      go.addEventListener("click", function () {
        if (memory) list();
        else play(s, true);
      });
      row.appendChild(go);
      var b = el("button", "g3-btn g3-btn--plain", memory ? t("replay") : t("others"));
      b.addEventListener("click", function () {
        if (memory) play(s, false);
        else list();
      });
      row.appendChild(b);
      c.appendChild(row);
      root.appendChild(c);
      if (good >= 5 && window.AndScenes) window.AndScenes.shower("town");
    }

    document.addEventListener("keydown", function (e) {
      if (!scene || !panel.offsetParent || !/^[1-3]$/.test(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
      var b = root.querySelectorAll(".tk-reply")[Number(e.key) - 1];
      if (b && !b.disabled) {
        e.preventDefault();
        b.click();
      }
    });

    list();
    return {
      render: function () {
        if (!scene) list();
      },
      /** Leaving the game: the scene starts again from the list next time. */
      stop: function () {
        if (scene) list();
      },
    };
  }

  window.AndTalk = { mount: mount };
})();
