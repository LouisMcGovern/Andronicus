/* Grammar & tenses engine: lesson pages, interactive practice and the tenses timeline.
 * window.AndGrammar = {
 *   lessonView(lesson, opts)   -> element  (rule, formula, French trap, examples, extra block, practice)
 *   practice(questions, opts)  -> element  (mc, type, spot, build, sort; wrong ones come back once)
 *   timeline(tenses, opts)     -> element  (past / present / future + "off the timeline")
 *   verbTable(rows, opts)      -> element  (irregular verbs, most common first)
 * }
 * opts.lang: "fr" | "en" for explanations and instructions. Exercises stay in the language being learnt.
 */
(function () {
  "use strict";

  var UI = {
    fr: {
      rule: "La règle", form: "Comment ça se forme", trap: "Le piège pour les francophones", examples: "Exemples",
      practice: "À toi de jouer", check: "Vérifier", next: "Continuer", right: "Bravo !", wrong: "Pas tout à fait.",
      answer: "La réponse : ", hint: "Indice", tapWrong: "Touche le mot qui est faux.",
      build: "Remets les mots dans l'ordre.", sortIt: "Range chaque élément dans la bonne boîte.",
      typeIt: "Écris la réponse.", choose: "Choisis la bonne réponse.", undo: "Effacer",
      done: "Leçon terminée !", score: "{n} sur {t} du premier coup", again: "Recommencer", back: "← Retour",
      progress: "Question {n} sur {t}", retry: "À revoir", correction: "Correction : ",
      past: "Passé", present: "Présent", future: "Futur", now: "maintenant", bridge: "Passé → maintenant",
      off: "Hors de la frise", use: "Quand l'utiliser", irregulars: "Les verbes irréguliers",
      showAll: "Voir les {n} verbes", showLess: "Voir moins", base: "Base", pastCol: "Prétérit",
      ppCol: "Participe passé", meaning: "Français", yourLevel: "Ton niveau", levelTag: "Niveau {l}",
      exercises: "Exercices", none: "Pas d'exercices à ce niveau pour ce temps.",
      stars: "{n} étoile(s) sur 3", tapTense: "Touche un temps pour tout voir : la règle, les irréguliers et les exercices.",
      wrongWord: "Ce mot-là est correct.",
    },
    en: {
      rule: "The rule", form: "How to form it", trap: "The trap for French speakers", examples: "Examples",
      practice: "Your turn", check: "Check", next: "Continue", right: "Well done!", wrong: "Not quite.",
      answer: "The answer: ", hint: "Hint", tapWrong: "Tap the word that is wrong.",
      build: "Put the words in the right order.", sortIt: "Put each item in the right box.",
      typeIt: "Type the answer.", choose: "Choose the right answer.", undo: "Clear",
      done: "Lesson complete!", score: "{n} out of {t} first time", again: "Try again", back: "← Back",
      progress: "Question {n} of {t}", retry: "Try again", correction: "Correction: ",
      past: "Past", present: "Present", future: "Future", now: "now", bridge: "Past → now",
      off: "Off the timeline", use: "When to use it", irregulars: "Irregular verbs",
      showAll: "Show all {n} verbs", showLess: "Show fewer", base: "Base", pastCol: "Past simple",
      ppCol: "Past participle", meaning: "French", yourLevel: "Your level", levelTag: "{l} level",
      exercises: "Exercises", none: "No exercises at this level for this tense.",
      stars: "{n} star(s) out of 3", tapTense: "Tap a tense to see everything: the rule, the irregular verbs and the exercises.",
      wrongWord: "That word is correct.",
    },
  };

  function L(opts) {
    return opts && opts.lang === "en" ? "en" : "fr";
  }
  function T(opts, key, vars) {
    var s = (UI[L(opts)] || UI.fr)[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace("{" + k + "}", vars[k]);
      });
    }
    return s;
  }
  function pick(obj, opts) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[L(opts)] || obj.fr || obj.en || "";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  /** "I **played** it" -> text with <mark> for the bold part (safe: text nodes only). */
  function rich(text) {
    var span = el("span");
    String(text || "")
      .split(/(\*\*[^*]+\*\*)/)
      .forEach(function (part) {
        if (/^\*\*[^*]+\*\*$/.test(part)) span.appendChild(el("mark", "gm-mark", part.slice(2, -2)));
        else if (part) span.appendChild(document.createTextNode(part));
      });
    return span;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[.!?,;:]+$/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function section(title, cls) {
    var s = el("section", "gm-block" + (cls ? " " + cls : ""));
    s.appendChild(el("h4", "gm-block__title", title));
    return s;
  }
  function vibrate(p) {
    try {
      if (navigator.vibrate) navigator.vibrate(p);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ */
  /* The gap sentence: "She ___ to school." with the gap as a slot        */
  function gapSentence(text, hint) {
    var p = el("p", "gm-q");
    var parts = String(text).split("___");
    var slots = [];
    parts.forEach(function (part, i) {
      if (part) p.appendChild(document.createTextNode(part));
      if (i < parts.length - 1) {
        var s = el("span", "gm-gap", " ");
        p.appendChild(s);
        slots.push(s);
      }
    });
    if (hint) {
      p.appendChild(document.createTextNode(" "));
      p.appendChild(el("span", "gm-hint", "(" + hint + ")"));
    }
    return { node: p, slots: slots };
  }
  function fillSlots(slots, answer, ok) {
    var bits = String(answer).split(" / ");
    slots.forEach(function (s, i) {
      s.textContent = bits.length === slots.length ? bits[i] : i === 0 ? answer : "";
      s.classList.add(ok ? "is-right" : "is-fixed");
    });
  }

  /* ------------------------------------------------------------------ */
  /* One question. done(ok) is called once the student presses Continue. */
  function renderQuestion(q, opts, done) {
    var box = el("div", "gm-card");
    var kind = q[0];
    var feedback = el("div", "gm-feedback");
    feedback.setAttribute("aria-live", "polite");
    var nextBtn = el("button", "gm-btn gm-btn--primary gm-next", T(opts, "next"));
    nextBtn.type = "button";
    nextBtn.hidden = true;
    var result = null;
    nextBtn.addEventListener("click", function () {
      done(result);
    });

    function finish(ok, answerText, why) {
      result = ok;
      if (opts._onAnswer) opts._onAnswer(ok, box);
      feedback.innerHTML = "";
      feedback.className = "gm-feedback " + (ok ? "is-right" : "is-wrong");
      var head = el("strong", null, ok ? T(opts, "right") : T(opts, "wrong"));
      feedback.appendChild(head);
      if (!ok && answerText) {
        var a = el("span", "gm-feedback__answer");
        a.appendChild(document.createTextNode(" " + T(opts, "answer")));
        a.appendChild(el("b", null, answerText));
        feedback.appendChild(a);
      }
      if (why) feedback.appendChild(el("p", "gm-feedback__why", why));
      nextBtn.hidden = false;
      vibrate(ok ? 8 : [12, 40, 12]);
      setTimeout(function () {
        try {
          nextBtn.focus({ preventScroll: true });
        } catch (e) {}
      }, 30);
    }

    var instr = el("p", "gm-instr");
    box.appendChild(instr);

    if (kind === "mc") {
      instr.textContent = T(opts, "choose");
      var g = gapSentence(q[1], q[2]);
      box.appendChild(g.node);
      var row = el("div", "gm-options");
      shuffle([q[3]].concat(q[4])).forEach(function (o) {
        var b = el("button", "gm-option", o);
        b.type = "button";
        b.addEventListener("click", function () {
          if (result !== null) return;
          var ok = o === q[3];
          Array.prototype.forEach.call(row.children, function (c) {
            c.disabled = true;
            if (c.textContent === q[3]) c.classList.add("is-right");
          });
          if (!ok) b.classList.add("is-wrong");
          fillSlots(g.slots, q[3], ok);
          finish(ok, q[3], q[L(opts) === "en" ? 6 : 5]);
        });
        row.appendChild(b);
      });
      box.appendChild(row);
    } else if (kind === "type") {
      instr.textContent = T(opts, "typeIt");
      var g2 = gapSentence(q[1], q[2]);
      box.appendChild(g2.node);
      var accepted = (Array.isArray(q[3]) ? q[3] : [q[3]]).map(norm);
      var form = el("form", "gm-type");
      var input = el("input", "gm-input");
      input.type = "text";
      input.autocomplete = "off";
      input.autocapitalize = "off";
      input.spellcheck = false;
      input.setAttribute("aria-label", T(opts, "typeIt"));
      var go = el("button", "gm-btn gm-btn--primary", T(opts, "check"));
      go.type = "submit";
      form.appendChild(input);
      form.appendChild(go);
      if (opts.accents) {
        // For students whose keyboard has no French letters.
        var keys = el("div", "gm-accents");
        "é è ê à â ç î ï ô û ù œ".split(" ").forEach(function (ch) {
          var k = el("button", "gm-accent", ch);
          k.type = "button";
          k.addEventListener("mousedown", function (e) { e.preventDefault(); });
          k.addEventListener("click", function () {
            if (input.disabled) return;
            var a = input.selectionStart, b = input.selectionEnd;
            input.value = input.value.slice(0, a) + ch + input.value.slice(b);
            input.focus({ preventScroll: true });
            input.setSelectionRange(a + 1, a + 1);
          });
          keys.appendChild(k);
        });
        box.appendChild(keys);
      }
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (result !== null) return;
        if (!input.value.trim()) return;
        var ok = accepted.indexOf(norm(input.value)) >= 0;
        input.disabled = true;
        go.disabled = true;
        input.classList.add(ok ? "is-right" : "is-wrong");
        var first = Array.isArray(q[3]) ? q[3][0] : q[3];
        fillSlots(g2.slots, first, ok);
        finish(ok, first, q[L(opts) === "en" ? 5 : 4]);
      });
      box.appendChild(form);
      setTimeout(function () {
        try {
          input.focus({ preventScroll: true });
        } catch (e) {}
      }, 50);
    } else if (kind === "spot") {
      instr.textContent = T(opts, "tapWrong");
      var line = el("p", "gm-q gm-spot");
      var target = null;
      String(q[1])
        .split(/(\*[^*]+\*)/)
        .forEach(function (chunk) {
          if (!chunk) return;
          var isWrong = /^\*[^*]+\*$/.test(chunk);
          var words = isWrong ? [chunk.slice(1, -1)] : chunk.split(/(\s+)/);
          words.forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) {
              line.appendChild(document.createTextNode(" "));
              return;
            }
            var b = el("button", "gm-word", w);
            b.type = "button";
            if (isWrong) target = b;
            b.addEventListener("click", function () {
              if (result !== null) return;
              var ok = b === target;
              Array.prototype.forEach.call(line.querySelectorAll(".gm-word"), function (x) {
                x.disabled = true;
              });
              target.classList.add(ok ? "is-right" : "is-target");
              if (!ok) b.classList.add("is-wrong");
              var fix = el("span", "gm-fix", "→ " + q[2]);
              target.insertAdjacentElement("afterend", fix);
              finish(ok, ok ? null : target.textContent + " → " + q[2], q[L(opts) === "en" ? 4 : 3]);
            });
            line.appendChild(b);
          });
        });
      box.appendChild(line);
    } else if (kind === "build") {
      instr.textContent = T(opts, "build");
      // French writes a space before ? and !: the mark stays on its word's tile.
      var targetWords = String(q[1]).split(/\s+(?![?!:;»])/);
      var answerLine = el("div", "gm-build__answer");
      var bank = el("div", "gm-build__bank");
      var picked = [];
      var order = shuffle(
        targetWords.map(function (w, i) {
          return { w: w, i: i };
        })
      );
      // Never show the words already in the right order.
      if (order.every(function (o, i) { return o.i === i; }) && order.length > 1) order.push(order.shift());
      function check() {
        if (picked.length !== targetWords.length || result !== null) return;
        var said = picked
          .map(function (p) {
            return p.w;
          })
          .join(" ");
        var ok = wordOrders(q[1], q[2]).indexOf(norm(said).replace(/[,;]/g, "")) >= 0;
        answerLine.classList.add(ok ? "is-right" : "is-wrong");
        Array.prototype.forEach.call(box.querySelectorAll(".gm-chip"), function (c) {
          c.disabled = true;
        });
        undoBtn.hidden = true;
        finish(ok, q[1], "");
      }
      order.forEach(function (o, oi) {
        var chip = el("button", "gm-chip", o.w);
        chip.style.setProperty("--i", String(oi));
        chip.type = "button";
        chip.addEventListener("click", function () {
          if (result !== null) return;
          if (chip.parentNode === bank) {
            picked.push(o);
            answerLine.appendChild(chip);
            check();
          } else {
            picked.splice(picked.indexOf(o), 1);
            bank.appendChild(chip);
          }
        });
        bank.appendChild(chip);
      });
      var undoBtn = el("button", "gm-btn gm-btn--ghost gm-build__undo", T(opts, "undo"));
      undoBtn.type = "button";
      undoBtn.addEventListener("click", function () {
        if (result !== null) return;
        Array.prototype.slice.call(answerLine.children).forEach(function (c) {
          bank.appendChild(c);
        });
        picked = [];
      });
      box.appendChild(answerLine);
      box.appendChild(bank);
      box.appendChild(undoBtn);
    } else if (kind === "sort") {
      instr.textContent = T(opts, "sortIt");
      var names = [pick({ fr: q[1][0], en: q[1][1] }, opts), pick({ fr: q[2][0], en: q[2][1] }, opts)];
      var items = shuffle(q[3]);
      var choice = {};
      var list = el("div", "gm-sort");
      var head = el("div", "gm-sort__head");
      head.appendChild(el("span", "gm-sort__box gm-sort__box--a", names[0]));
      head.appendChild(el("span", "gm-sort__box gm-sort__box--b", names[1]));
      list.appendChild(head);
      var checkBtn = el("button", "gm-btn gm-btn--primary", T(opts, "check"));
      checkBtn.type = "button";
      checkBtn.disabled = true;
      items.forEach(function (it, idx) {
        var r = el("div", "gm-sort__row");
        var a = el("button", "gm-sort__pick", "←");
        var b = el("button", "gm-sort__pick", "→");
        a.type = b.type = "button";
        a.setAttribute("aria-label", names[0]);
        b.setAttribute("aria-label", names[1]);
        var label = el("span", "gm-sort__item", it[0]);
        function set(side) {
          if (result !== null) return;
          choice[idx] = side;
          r.classList.toggle("is-a", side === 0);
          r.classList.toggle("is-b", side === 1);
          checkBtn.disabled = Object.keys(choice).length !== items.length;
        }
        a.addEventListener("click", function () {
          set(0);
        });
        b.addEventListener("click", function () {
          set(1);
        });
        label.addEventListener("click", function () {
          set(choice[idx] === 0 ? 1 : 0);
        });
        r.appendChild(a);
        r.appendChild(label);
        r.appendChild(b);
        list.appendChild(r);
      });
      checkBtn.addEventListener("click", function () {
        if (result !== null) return;
        var allOk = true;
        Array.prototype.forEach.call(list.querySelectorAll(".gm-sort__row"), function (r, idx) {
          var ok = choice[idx] === items[idx][1];
          if (!ok) allOk = false;
          r.classList.add(ok ? "is-right" : "is-wrong");
          if (!ok) {
            r.classList.toggle("is-a", items[idx][1] === 0);
            r.classList.toggle("is-b", items[idx][1] === 1);
          }
          Array.prototype.forEach.call(r.querySelectorAll("button"), function (x) {
            x.disabled = true;
          });
        });
        checkBtn.disabled = true;
        finish(allOk, null, "");
      });
      box.appendChild(list);
      box.appendChild(checkBtn);
    }

    box.appendChild(feedback);
    box.appendChild(nextBtn);
    return box;
  }

  /* ---------- The journey above the questions ----------
   * Every right answer moves the traveller on: a camel caravan across the dunes (tenses) or a comet
   * on its way to a ringed planet (grammar). Both are drawn by scenes.js. */
  var CAMEL =
    '<svg viewBox="0 0 120 96" aria-hidden="true"><g class="jr-legs jr-legs--a"><path d="M35 50 C34 62 38 68 36 78 L35 92 L41 92 L41.5 78 C44 68 43 60 44 52z"/><path d="M76 50 C78 62 74 68 76 78 L77 92 L83 92 L81.5 78 C81 68 85 60 84 50z"/></g>' +
    '<g class="jr-legs jr-legs--b"><path d="M41 50 C43 62 47 67 46 78 L47 92 L53 92 L51 78 C51 68 51 60 51 52z"/><path d="M69 52 C68 62 65 68 66 78 L64 92 L70 92 L71 78 C73 68 76 62 77 52z"/></g>' +
    '<path d="M27 47 C25 41 28 36 34 34 C38 32 42 30 45 24 C48 17 55 13 60 15 C66 17 68 24 72 29 C76 32 82 32 87 33 C92 34 95 30 96 25 C98 19 99 13 102 9 C104 6 107 5 109 5 L108.4 2.4 L111.4 5 C115 6 118 8 119.4 11 C120 12.6 119 14 117 13.8 C114 13.6 111 13.4 109 14.4 C107.4 19 107 27 104 34 C101 41 95 45 90 49 C84 54 76 56 68 55 C58 57 48 56 40 55 C32 56 28 53 27 47z"/>' +
    '<path d="M28 41 C23 45 23 53 25 61 L22.4 66 C21 60 19 50 23 42z"/></svg>';
  var RIDER =
    '<svg viewBox="0 0 40 60" aria-hidden="true"><path d="M13 60 C10 44 11 30 16 22 C14 18 14 11 20 9 C26 10 27 17 24.6 21.6 C30 28 32 44 30 60z"/><path d="M15 13 C17 5 25 6 26 14 C27 20 29 24 31 29 C26 28 23 24 22 19z"/></svg>';
  var PALMS =
    '<svg viewBox="0 0 110 100" aria-hidden="true"><path d="M44 98 C46 74 43 54 36 34 L40 33 C49 52 53 74 53 98z"/><path d="M70 98 C70 82 74 68 81 55 L84.6 56.6 C79 69 77 83 78 98z"/>' +
    '<path d="M38 34 C27 25 13 26 4 37 C15 32 25 32 34 36 C23 37 14 45 12 57 C19 47 27 41 37 37 C33 46 34 56 40 64 C39 54 40 45 41 37 C49 42 56 50 59 60 C61 48 54 38 43 35 C54 32 65 34 73 41 C68 29 54 25 42 32 C46 23 55 17 66 17 C53 11 42 18 38 30 C36 20 28 12 17 12 C28 17 34 25 38 34z"/>' +
    '<path d="M82 56 C75 49 65 50 59 57 C67 54 74 55 80 58 C73 60 68 66 68 74 C72 67 77 62 82 59 C80 66 82 73 87 78 C85 71 85 64 85 59 C91 62 96 67 98 74 C99 65 94 59 86 57 C94 55 101 57 107 62 C103 53 93 50 85 54 C88 48 94 44 101 45 C93 40 85 45 82 52 C80 46 75 42 68 42 C75 45 79 50 82 56z"/></svg>';

  function journey(kind) {
    var desert = kind === "desert";
    var t = el("div", "jr jr--" + kind);
    t.setAttribute("aria-hidden", "true");
    var pano = window.AndScenes ? window.AndScenes.panorama(t, desert ? "sands" : "comet", { ease: 2.6 }) : null;
    var caravan = null;
    var walk = null;
    if (desert) {
      t.insertAdjacentHTML("beforeend", '<span class="jr-oasis">' + PALMS + "</span>");
      caravan = el("span", "jr-caravan");
      caravan.innerHTML =
        '<i class="jr-camel jr-camel--3">' + CAMEL + '</i><i class="jr-camel jr-camel--2">' + CAMEL + '</i><i class="jr-camel jr-camel--1">' + CAMEL + '<b class="jr-rider">' + RIDER + "</b></i>";
      t.appendChild(caravan);
    }
    function replay(cls, ms) {
      t.classList.remove(cls);
      void t.offsetWidth;
      t.classList.add(cls);
      setTimeout(function () {
        t.classList.remove(cls);
      }, ms);
    }
    return {
      node: t,
      zone: desert ? "desert" : "space",
      move: function (frac) {
        frac = Math.max(0, Math.min(1, frac));
        if (pano) pano.go(frac);
        if (caravan) {
          caravan.style.left = "calc((100% - 13rem) * " + frac.toFixed(3) + ")";
          t.classList.add("is-walking");
          clearTimeout(walk);
          walk = setTimeout(function () {
            t.classList.remove("is-walking");
          }, 1500);
        }
      },
      stumble: function () {
        replay("is-gust", 900);
      },
      arrive: function () {
        if (window.AndScenes) window.AndScenes.shower(desert ? "desert" : "space");
      },
    };
  }

  /** Every full sentence a lesson can give for word-order practice. */
  function sentencesFrom(lesson) {
    var out = [];
    function add(sx) {
      sx = String(sx || "")
        .replace(/\*\*/g, "")
        .replace(/\s*\([^)]*\)/g, "")
        .replace(/\s+([.,!?])/g, "$1")
        .replace(/\s+/g, " ")
        .trim();
      if (!sx || /___|→|«|»|…|\/| — |^—/.test(sx)) return;
      var n = sx.split(" ").length;
      if (n < 3 || n > 12) return;
      if (!/^[A-Z]/.test(sx)) sx = sx.charAt(0).toUpperCase() + sx.slice(1);
      if (out.indexOf(sx) < 0) out.push(sx);
    }
    (lesson.ex || []).forEach(add);
    (lesson.q || []).forEach(function (q) {
      if (q[0] === "build") add(q[1]);
      else if (q[0] === "mc" || q[0] === "type") {
        var ans = q[0] === "mc" ? q[3] : Array.isArray(q[3]) ? q[3][0] : q[3];
        var parts = String(q[1]).split("___");
        var bits = String(ans).split(" / ");
        if (bits.length !== parts.length - 1) {
          if (parts.length !== 2) return;
          bits = [ans];
        }
        var sx = parts[0];
        for (var i = 0; i < bits.length; i += 1) sx += (bits[i] === "—" ? "" : bits[i]) + parts[i + 1];
        add(sx);
      }
    });
    return out;
  }

  /* English lets a time phrase open or close the sentence: "Yesterday we played" = "We played yesterday".
     Both are right, so both are accepted. alts = other correct orders written with the question. */
  var TIME_PHRASE =
    "(?:yesterday|today|tomorrow|tonight|now|sometimes|usually|(?:every|this|last|next) (?:day|week|month|year|night|morning|evening|afternoon|weekend|summer|winter|spring|autumn|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|on (?:mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?)|in the (?:morning|afternoon|evening)|at the moment|right now|at the weekend)";
  function wordOrders(sentence, alts) {
    var out = [sentence]
      .concat(alts || [])
      .map(function (x) {
        return norm(x).replace(/[,;]/g, "");
      });
    if (!/\?\s*$/.test(sentence)) {
      out.slice().forEach(function (x) {
        var end = x.match(new RegExp("^(.+) (" + TIME_PHRASE + ")$"));
        var start = x.match(new RegExp("^(" + TIME_PHRASE + ") (.+)$"));
        if (end) out.push(end[2] + " " + end[1]);
        if (start) out.push(start[2] + " " + start[1]);
        var mid = x.match(/^(i|you|we|they|he|she) (sometimes|usually) (.+)$/);
        if (mid) out.push(mid[2] + " " + mid[1] + " " + mid[3]);
      });
    }
    return out;
  }

  /** The next ten questions of a big pool: everything is seen once before anything comes back. */
  var ROUND = 10;
  function drawRound(questions) {
    if (questions.length <= ROUND) return questions;
    var key = "andronicus_round|" + questions[0][1];
    var seen = [];
    try {
      seen = JSON.parse(localStorage.getItem(key) || "[]");
    } catch (e) {}
    var fresh = questions.filter(function (q) {
      return seen.indexOf(String(q[1])) < 0;
    });
    var round = shuffle(fresh).slice(0, ROUND);
    if (round.length < ROUND) {
      seen = [];
      round = round.concat(
        shuffle(
          questions.filter(function (q) {
            return round.indexOf(q) < 0;
          })
        ).slice(0, ROUND - round.length)
      );
    }
    round.forEach(function (q) {
      seen.push(String(q[1]));
    });
    try {
      localStorage.setItem(key, JSON.stringify(seen));
    } catch (e) {}
    return round;
  }

  function practice(pool, opts) {
    opts = opts || {};
    var questions = pool;
    var desert = opts.theme === "desert";
    var space = opts.theme === "space";
    var wrap = el("div", "gm-practice" + (desert ? " gm-practice--desert" : "") + (space ? " gm-practice--space" : ""));
    var track = desert || space ? journey(opts.theme) : null;
    var current = null;
    if (track) wrap.appendChild(track.node);
    var body = el("div", "gm-practice__body");
    wrap.appendChild(body);
    var total = questions.length;
    var queue, firstTry, seen, step, retries, streak;
    var qOpts = {};
    Object.keys(opts).forEach(function (k) {
      qOpts[k] = opts[k];
    });
    qOpts._onAnswer = function (ok, box) {
      var first = current && !seen[current.id];
      if (opts.onAnswer) {
        var pts = opts.onAnswer(ok, first);
        if (pts > 0) {
          var pop = el("span", "gm-pts", "+" + pts);
          box.appendChild(pop);
          setTimeout(function () {
            pop.remove();
          }, 1200);
        }
      }
      if (!track) return;
      if (ok) {
        streak += 1;
        if (window.AndScenes) {
          window.AndScenes.burst(track.zone, box.querySelector(".gm-option.is-right, .gm-build__answer, .gm-word.is-right, .gm-input, .gm-sort") || box, Math.min(3, streak / 2));
        }
        if (streak >= 3) {
          var combo = el("span", "dz-combo", "×" + streak);
          box.appendChild(combo);
          setTimeout(function () {
            combo.remove();
          }, 1100);
        }
      } else {
        streak = 0;
        track.stumble();
      }
    };

    function start() {
      questions = drawRound(pool);
      total = questions.length;
      queue = shuffle(
        questions.map(function (q, i) {
          return { q: q, id: i };
        })
      );
      firstTry = 0;
      seen = {};
      step = 0;
      retries = 0;
      streak = 0;
      if (track) {
        track.move(0);
      }
      show();
    }

    function stars() {
      var r = total ? firstTry / total : 0;
      return r >= 0.9 ? 3 : r >= 0.7 ? 2 : 1;
    }

    function show() {
      body.innerHTML = "";
      if (!queue.length) {
        var n = stars();
        if (track) {
          track.move(1);
          track.arrive();
        }
        var res = el("div", "gm-result");
        var st = el("p", "gm-stars");
        st.setAttribute("aria-label", T(opts, "stars", { n: String(n) }));
        for (var i = 0; i < 3; i += 1) {
          var sp = el("span", i < n ? "is-on" : "", "★");
          sp.style.animationDelay = 0.15 + i * 0.18 + "s";
          st.appendChild(sp);
        }
        res.appendChild(st);
        res.appendChild(el("h4", "gm-result__title", opts.doneLabel || T(opts, "done")));
        res.appendChild(el("p", "gm-result__score", T(opts, "score", { n: String(firstTry), t: String(total) })));
        var note = opts.onFinish ? opts.onFinish(n, firstTry, total) : null;
        if (note) res.appendChild(el("p", "gm-result__note", note));
        var again = el("button", "gm-btn gm-btn--primary", opts.againLabel || T(opts, "again"));
        again.type = "button";
        again.addEventListener("click", opts.onAgain || start);
        res.appendChild(again);
        if (opts.extraButton) res.appendChild(opts.extraButton);
        body.appendChild(res);
        return;
      }
      step += 1;
      if (track) {
        track.move((step - 1) / (total + retries));
      } else {
        var bar = el("div", "gm-progress");
        var fill = el("span");
        fill.style.width = Math.round(((step - 1) / (total + retries)) * 100) + "%";
        bar.appendChild(fill);
        body.appendChild(bar);
      }
      var item = queue[0];
      current = item;
      var meta = el("p", "gm-step", T(opts, "progress", { n: String(step), t: String(total + retries) }));
      if (seen[item.id]) meta.appendChild(el("span", "gm-step__retry", T(opts, "retry")));
      body.appendChild(meta);
      body.appendChild(
        renderQuestion(item.q, qOpts, function (ok) {
          if (!seen[item.id]) {
            seen[item.id] = true;
            if (ok) firstTry += 1;
          }
          queue.shift();
          if (!ok && !item.again) {
            retries += 1;
            queue.push({ q: item.q, id: item.id, again: true });
          }
          show();
          var top = wrap.getBoundingClientRect().top;
          if (top < 0) wrap.scrollIntoView({ block: "start", behavior: "smooth" });
        })
      );
    }

    if (!total) body.appendChild(el("p", "gm-muted", T(opts, "none")));
    else start();
    return wrap;
  }

  /* ------------------------------------------------------------------ */
  function lessonView(lesson, opts) {
    opts = opts || {};
    var wrap = el("div", "gm-lesson");
    if (lesson.rule) {
      var rule = section(T(opts, "rule"), "gm-block--rule");
      rule.appendChild(el("p", "gm-rule", pick(lesson.rule, opts)));
      wrap.appendChild(rule);
    }

    if (lesson.form && lesson.form.length) {
      var f = section(T(opts, "form"), "gm-block--form");
      var ul = el("ul", "gm-form");
      lesson.form.forEach(function (line) {
        var li = el("li");
        li.appendChild(rich(line));
        ul.appendChild(li);
      });
      f.appendChild(ul);
      wrap.appendChild(f);
    }
    if (lesson.trap) {
      var t = section(opts.trapTitle || T(opts, "trap"), "gm-block--trap");
      t.appendChild(el("p", "gm-trap", pick(lesson.trap, opts)));
      wrap.appendChild(t);
    }
    if (lesson.ex && lesson.ex.length) {
      var e = section(T(opts, "examples"), "gm-block--ex");
      var ol = el("ul", "gm-examples");
      lesson.ex.forEach(function (line) {
        var li = el("li");
        li.appendChild(rich(line));
        ol.appendChild(li);
      });
      e.appendChild(ol);
      wrap.appendChild(e);
    }
    if (opts.extra) wrap.appendChild(opts.extra);
    if (opts.withPractice !== false) {
      var p = section(T(opts, "practice"), "gm-block--practice");
      p.appendChild(practice(lesson.q || [], opts));
      wrap.appendChild(p);
    }
    return wrap;
  }

  /* ------------------------------------------------------------------ */
  /* Irregular verbs table, most common first; col = 1 (past) or 2 (participle) to highlight. */
  function verbTable(rows, opts) {
    opts = opts || {};
    var wrap = el("div", "gm-verbs");
    var shown = opts.first || 20;
    var open = false;
    var table = el("table", "gm-verbs__table");
    var thead = el("thead");
    var hr = el("tr");
    [T(opts, "base"), T(opts, "pastCol"), T(opts, "ppCol"), T(opts, "meaning")].forEach(function (h, i) {
      var th = el("th", i === opts.col ? "is-col" : "", h);
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el("tbody");
    table.appendChild(tbody);
    var more = el("button", "gm-btn gm-btn--ghost gm-verbs__more");
    more.type = "button";
    function draw() {
      tbody.innerHTML = "";
      rows.slice(0, open ? rows.length : shown).forEach(function (r) {
        var tr = el("tr");
        for (var i = 0; i < 4; i += 1) tr.appendChild(el("td", i === opts.col ? "is-col" : "", r[i]));
        tbody.appendChild(tr);
      });
      more.textContent = open ? T(opts, "showLess") : T(opts, "showAll", { n: String(rows.length) });
      more.hidden = rows.length <= shown;
    }
    more.addEventListener("click", function () {
      open = !open;
      draw();
    });
    var scroll = el("div", "gm-scroll");
    scroll.appendChild(table);
    wrap.appendChild(scroll);
    wrap.appendChild(more);
    draw();
    return wrap;
  }

  /* ------------------------------------------------------------------ */
  /* The timeline. opts.level = base level; opts.onOpen(tense). opts.levelName(base) -> label */
  var LEVEL_RANK = { beginner: 0, intermediate: 1, advanced: 2 };
  function timeline(tenses, opts) {
    opts = opts || {};
    var wrap = el("div", "gm-timeline");
    wrap.appendChild(el("p", "gm-muted gm-timeline__tip", T(opts, "tapTense")));
    var line = el("div", "gm-tl");
    var arrow = el("div", "gm-tl__arrow");
    arrow.innerHTML =
      '<span class="gm-tl__lab gm-tl__lab--past"></span><span class="gm-tl__now"><i></i><b></b></span><span class="gm-tl__lab gm-tl__lab--future"></span>';
    arrow.querySelector(".gm-tl__lab--past").textContent = T(opts, "past");
    arrow.querySelector(".gm-tl__lab--future").textContent = T(opts, "future");
    arrow.querySelector(".gm-tl__now b").textContent = T(opts, "now");
    if (opts.theme === "desert") {
      var walker = el("span", "gm-tl__camel");
      walker.innerHTML = CAMEL;
      arrow.appendChild(walker);
      wrap.classList.add("gm-timeline--desert");
    }
    line.appendChild(arrow);
    var cols = el("div", "gm-tl__cols");
    var groups = [
      ["past", T(opts, "past")],
      ["bridge", T(opts, "bridge")],
      ["present", T(opts, "present")],
      ["future", T(opts, "future")],
    ];
    var myRank = LEVEL_RANK[opts.level] || 0;
    var chipN = 0;
    function chip(t) {
      var b = el("button", "gm-tense");
      b.style.setProperty("--i", String(chipN++));
      b.type = "button";
      var r = LEVEL_RANK[t.level] || 0;
      if (r === myRank) b.classList.add("is-level");
      else if (r > myRank) b.classList.add("is-later");
      b.appendChild(el("span", "gm-tense__name", pick(t.name, opts)));
      if (t.short) b.appendChild(el("span", "gm-tense__short", t.short));
      if (opts.levelName) b.appendChild(el("span", "gm-tense__lvl", opts.levelName(t.level)));
      b.addEventListener("click", function () {
        if (opts.onOpen) opts.onOpen(t);
      });
      return b;
    }
    groups.forEach(function (g) {
      var items = tenses.filter(function (t) {
        return t.pos === g[0];
      });
      if (!items.length) return;
      var col = el("div", "gm-tl__col gm-tl__col--" + g[0]);
      col.appendChild(el("h4", "gm-tl__colhead", g[1]));
      items.forEach(function (t) {
        col.appendChild(chip(t));
      });
      cols.appendChild(col);
    });
    line.appendChild(cols);
    wrap.appendChild(line);
    var offItems = tenses.filter(function (t) {
      return t.pos === "off";
    });
    if (offItems.length) {
      var off = el("div", "gm-tl__off");
      off.appendChild(el("h4", "gm-tl__colhead", T(opts, "off")));
      var row = el("div", "gm-tl__offrow");
      offItems.forEach(function (t) {
        row.appendChild(chip(t));
      });
      off.appendChild(row);
      wrap.appendChild(off);
    }
    return wrap;
  }

  /** Small bar showing where one tense sits on the timeline. */
  function miniLine(pos, opts) {
    var m = el("div", "gm-mini gm-mini--" + pos);
    m.innerHTML = '<span class="gm-mini__bar"></span><span class="gm-mini__now"></span><span class="gm-mini__dot"></span>';
    m.setAttribute("aria-hidden", "true");
    return m;
  }

  window.AndGrammar = {
    lessonView: lessonView,
    practice: practice,
    timeline: timeline,
    verbTable: verbTable,
    sentencesFrom: sentencesFrom,
    miniLine: miniLine,
    section: section,
    t: T,
    pick: pick,
    rich: rich,
    LEVEL_RANK: LEVEL_RANK,
  };
})();
