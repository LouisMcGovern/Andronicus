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
      var targetWords = String(q[1]).split(/\s+/);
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
        var ok = norm(said) === norm(q[1]);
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

  /* ------------------------------------------------------------------ */
  /* ---------- Desert scene for the tenses game ---------- */
  var CAMEL =
    '<svg viewBox="0 0 80 62" class="dz-camel__svg" aria-hidden="true">' +
    '<g class="dz-leg dz-leg--a"><path d="M22 38 L21 58" /><path d="M52 38 L53 58" /></g>' +
    '<g class="dz-leg dz-leg--b"><path d="M28 38 L29 58" /><path d="M57 37 L58 58" /></g>' +
    '<g class="dz-camel__body">' +
    '<path d="M15 30 Q11 36 13 42" stroke="#a8743f" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="36" cy="33" rx="22" ry="10" fill="#d9a066"/>' +
    '<path d="M22 30 C24 12 44 10 48 28 Z" fill="#d9a066"/>' +
    '<path d="M25 25 C28 15 42 14 45 25 L44 29 L26 29 Z" fill="#c0392b"/>' +
    '<path d="M27 27 L43 27" stroke="#f3c44f" stroke-width="2"/>' +
    '<path d="M54 32 C60 26 60 18 63 12" stroke="#d9a066" stroke-width="8" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="68" cy="12" rx="8" ry="5" fill="#d9a066"/>' +
    '<path d="M62 8 L63 4 L65 8 Z" fill="#b97f45"/>' +
    '<circle cx="69" cy="10" r="1.4" fill="#2b1d12"/>' +
    '<path d="M73 14 Q75 15 76 13" stroke="#2b1d12" stroke-width="1" fill="none"/>' +
    "</g></svg>";
  var PALM =
    '<svg viewBox="0 0 70 70" class="dz-oasis__svg" aria-hidden="true">' +
    '<ellipse cx="38" cy="62" rx="30" ry="6" fill="#4fb3d9"/><ellipse cx="38" cy="61" rx="22" ry="3.5" fill="#8fd6ee"/>' +
    '<path d="M30 60 C28 44 30 30 36 18" stroke="#8a5a2b" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M36 18 C26 12 16 14 10 22 C20 18 28 18 36 20 Z" fill="#3f9a45"/>' +
    '<path d="M36 18 C44 8 56 8 62 16 C52 13 44 15 37 20 Z" fill="#4fb055"/>' +
    '<path d="M36 18 C32 6 24 2 16 4 C26 6 31 11 35 19 Z" fill="#4fb055"/>' +
    '<path d="M36 18 C44 20 52 28 54 36 C47 29 42 25 35 21 Z" fill="#3f9a45"/>' +
    '<circle cx="35" cy="21" r="2.5" fill="#7a4a1e"/><circle cx="39" cy="21" r="2.5" fill="#7a4a1e"/></svg>';
  var WEED =
    '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="12" fill="none" stroke="#a37b4d" stroke-width="2"/>' +
    '<path d="M5 12 C12 4 22 8 25 18 M7 21 C12 10 20 12 24 9 M10 25 C10 16 19 20 21 25 M8 8 C15 14 13 22 20 26" stroke="#b98d5c" stroke-width="1.6" fill="none"/></svg>';

  function desertTrack() {
    var t = el("div", "dz-track");
    t.setAttribute("aria-hidden", "true");
    t.innerHTML =
      '<span class="dz-sun"></span><span class="dz-dune dz-dune--back"></span><span class="dz-dune dz-dune--front"></span>' +
      '<span class="dz-oasis">' + PALM + "</span>" +
      '<span class="dz-camel"><span class="dz-camel__inner">' + CAMEL + "</span></span>";
    var camel = t.querySelector(".dz-camel");
    var inner = t.querySelector(".dz-camel__inner");
    var walkTimer = null;
    return {
      node: t,
      move: function (frac) {
        camel.style.left = "calc((100% - 120px) * " + Math.max(0, Math.min(1, frac)).toFixed(3) + " + 4px)";
        t.classList.add("is-walking");
        clearTimeout(walkTimer);
        walkTimer = setTimeout(function () {
          t.classList.remove("is-walking");
        }, 900);
      },
      cheer: function () {
        inner.classList.remove("is-hop");
        void inner.offsetWidth;
        inner.classList.add("is-hop");
        var puff = el("span", "dz-puff");
        for (var i = 0; i < 7; i += 1) {
          var g = el("i");
          g.style.setProperty("--dx", (Math.random() * 60 - 30).toFixed(0) + "px");
          g.style.setProperty("--dy", (-10 - Math.random() * 26).toFixed(0) + "px");
          puff.appendChild(g);
        }
        camel.appendChild(puff);
        setTimeout(function () {
          puff.remove();
        }, 800);
      },
      tumble: function () {
        var w = el("span", "dz-weed");
        w.innerHTML = WEED;
        t.appendChild(w);
        inner.classList.remove("is-shake");
        void inner.offsetWidth;
        inner.classList.add("is-shake");
        setTimeout(function () {
          w.remove();
        }, 1700);
      },
      arrive: function () {
        t.classList.add("is-arrived");
      },
      reset: function () {
        t.classList.remove("is-arrived");
      },
    };
  }

  /** Sand grains bursting out of an element (the answer that was right). */
  function sandBurst(target) {
    if (!target || !target.getBoundingClientRect) return;
    var b = el("span", "dz-burst");
    for (var i = 0; i < 12; i += 1) {
      var g = el("i");
      var a = (i / 12) * Math.PI * 2;
      g.style.setProperty("--dx", (Math.cos(a) * (30 + Math.random() * 30)).toFixed(0) + "px");
      g.style.setProperty("--dy", (Math.sin(a) * (20 + Math.random() * 24)).toFixed(0) + "px");
      b.appendChild(g);
    }
    target.style.position = target.style.position || "relative";
    target.appendChild(b);
    setTimeout(function () {
      b.remove();
    }, 750);
  }

  /* ---------- Space scene for the grammar game ---------- */
  var ROCKET =
    '<svg viewBox="0 0 80 40" class="sp-rocket__svg" aria-hidden="true">' +
    '<g class="sp-flame"><path d="M14 20 L-6 13 L0 20 L-6 27 Z" fill="#ffb02e"/><path d="M14 20 L2 16 L5 20 L2 24 Z" fill="#fff2a8"/></g>' +
    '<path d="M22 12 L12 4 L16 14 Z" fill="#e2483d"/><path d="M22 28 L12 36 L16 26 Z" fill="#e2483d"/>' +
    '<path d="M14 14 C30 6 56 6 72 20 C56 34 30 34 14 26 Z" fill="#f4f6fb"/>' +
    '<path d="M60 12 C66 14 70 17 72 20 C70 23 66 26 60 28 Z" fill="#e2483d"/>' +
    '<circle cx="44" cy="20" r="6" fill="#4a7dd8" stroke="#c9d3e6" stroke-width="2.5"/>' +
    '<circle cx="42" cy="18" r="1.8" fill="#bcd4ff"/></svg>';
  var PLANET =
    '<svg viewBox="0 0 70 70" class="sp-planet__svg" aria-hidden="true">' +
    '<circle cx="35" cy="35" r="20" fill="#7b6cf0"/><circle cx="29" cy="29" r="5" fill="#968af5"/><circle cx="42" cy="42" r="3.5" fill="#6658d8"/>' +
    '<ellipse cx="35" cy="37" rx="32" ry="7" fill="none" stroke="#f2b632" stroke-width="3" transform="rotate(-14 35 37)"/>' +
    '<path class="sp-flag" d="M35 15 L35 3 L46 7 L35 11" fill="#e2483d" stroke="#fff" stroke-width="1"/></svg>';
  var ROCK =
    '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M6 10 L13 4 L23 6 L28 15 L23 25 L12 27 L4 19 Z" fill="#8c8a99"/>' +
    '<circle cx="12" cy="12" r="3" fill="#6f6d7c"/><circle cx="20" cy="19" r="2.4" fill="#6f6d7c"/></svg>';

  function spaceTrack() {
    var t = el("div", "sp-track");
    t.setAttribute("aria-hidden", "true");
    var stars = "";
    for (var i = 0; i < 26; i += 1) {
      stars +=
        '<i style="left:' + (Math.random() * 100).toFixed(1) + "%;top:" + (Math.random() * 100).toFixed(1) +
        "%;animation-delay:" + (Math.random() * 3).toFixed(2) + "s;opacity:" + (0.4 + Math.random() * 0.6).toFixed(2) + '"></i>';
    }
    t.innerHTML =
      '<span class="sp-stars">' + stars + "</span>" +
      '<span class="sp-planet">' + PLANET + "</span>" +
      '<span class="sp-rocket"><span class="sp-rocket__inner">' + ROCKET + "</span></span>";
    var rocket = t.querySelector(".sp-rocket");
    var inner = t.querySelector(".sp-rocket__inner");
    var boostTimer = null;
    return {
      node: t,
      move: function (frac) {
        rocket.style.left = "calc((100% - 130px) * " + Math.max(0, Math.min(1, frac)).toFixed(3) + " + 8px)";
        t.classList.add("is-flying");
        clearTimeout(boostTimer);
        boostTimer = setTimeout(function () {
          t.classList.remove("is-flying");
        }, 900);
      },
      cheer: function () {
        inner.classList.remove("is-boost");
        void inner.offsetWidth;
        inner.classList.add("is-boost");
        var puff = el("span", "sp-spark");
        for (var i = 0; i < 8; i += 1) {
          var g = el("i");
          var a = (i / 8) * Math.PI * 2;
          g.style.setProperty("--dx", (Math.cos(a) * 26).toFixed(0) + "px");
          g.style.setProperty("--dy", (Math.sin(a) * 18).toFixed(0) + "px");
          puff.appendChild(g);
        }
        rocket.appendChild(puff);
        setTimeout(function () {
          puff.remove();
        }, 800);
      },
      tumble: function () {
        var r = el("span", "sp-rock");
        r.innerHTML = ROCK;
        t.appendChild(r);
        inner.classList.remove("is-shake");
        void inner.offsetWidth;
        inner.classList.add("is-shake");
        setTimeout(function () {
          r.remove();
        }, 1500);
      },
      arrive: function () {
        t.classList.add("is-arrived");
      },
      reset: function () {
        t.classList.remove("is-arrived");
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

  function practice(questions, opts) {
    opts = opts || {};
    var desert = opts.theme === "desert";
    var space = opts.theme === "space";
    var wrap = el("div", "gm-practice" + (desert ? " gm-practice--desert" : "") + (space ? " gm-practice--space" : ""));
    var track = desert ? desertTrack() : space ? spaceTrack() : null;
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
        track.cheer();
        sandBurst(box.querySelector(".gm-option.is-right, .gm-build__answer, .gm-word.is-right, .gm-input, .gm-sort") || box);
        if (streak >= 3) {
          var combo = el("span", "dz-combo", "×" + streak);
          box.appendChild(combo);
          setTimeout(function () {
            combo.remove();
          }, 1100);
        }
      } else {
        streak = 0;
        track.tumble();
      }
    };

    function start() {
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
        track.reset();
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
