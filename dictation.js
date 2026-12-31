/**
 * Dictation: listen to a phrase (read aloud by the browser) and type it.
 * Every phrase is worth 3 points, earned once per phrase (not if the student reveals the answer first).
 * A hint (the first letter of every word) costs 1 point.
 * Data comes from dictation-data.js (window.ANDRONICUS_DICTATION).
 * Mounted by app.js with:
 *   AndronicusDictation.mount(panel, level, { t, loadState, saveState, signedIn, addPoints, pointsAvailable })
 */
(function () {
  "use strict";

  var RAW = window.ANDRONICUS_DICTATION || {};
  var POINTS = { 1: 3, 2: 3, 3: 3 }; // every phrase is worth 3 points
  var HINT_COST = 1;
  var RATE_NORMAL = 0.92;
  var RATE_SLOW = 0.75; // much slower than this and voices start to sound distorted

  function phrases(level) {
    return (RAW[level] || []).map(function (line, i) {
      var bar = line.indexOf("|");
      var d = Math.max(1, Math.min(3, parseInt(line.slice(0, bar), 10) || 1));
      return { idx: i, diff: d, text: line.slice(bar + 1).trim() };
    });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- answer checking ---------- */

  var CONTRACTIONS = {
    "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are",
    "he's": "he is", "she's": "she is", "it's": "it is", "that's": "that is",
    "there's": "there is", "what's": "what is", "who's": "who is", "let's": "let us",
    "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have",
    "i'll": "i will", "you'll": "you will", "he'll": "he will", "she'll": "she will",
    "we'll": "we will", "they'll": "they will", "it'll": "it will",
    "i'd": "i would", "you'd": "you would", "he'd": "he would", "she'd": "she would",
    "we'd": "we would", "they'd": "they would", "who'd": "who would",
    "don't": "do not", "doesn't": "does not", "didn't": "did not", "isn't": "is not",
    "aren't": "are not", "wasn't": "was not", "weren't": "were not", "haven't": "have not",
    "hasn't": "has not", "hadn't": "had not", "won't": "will not", "wouldn't": "would not",
    "can't": "cannot", "couldn't": "could not", "shouldn't": "should not",
    "mustn't": "must not", "needn't": "need not",
    "should've": "should have", "would've": "would have", "could've": "could have",
    "whoever's": "whoever is", "where's": "where is", "here's": "here is", "how's": "how is",
  };
  /* "It's been…" is "it has", "I'd known" is "I had": by ear the student can't tell, so a
     contracted 's or 'd matches either full form ("is" or "has", "would" or "had"). */
  var EITHER = { "is": "is|has", "would": "would|had" };
  function sameWord(a, b) {
    if (a === b) return true;
    if (a.indexOf("|") >= 0 && b.indexOf("|") < 0) return a.split("|").indexOf(b) >= 0;
    if (b.indexOf("|") >= 0 && a.indexOf("|") < 0) return b.split("|").indexOf(a) >= 0;
    return false;
  }
  /* Digits typed for a number said aloud: 333000 -> "three hundred and thirty three thousand". */
  var UNITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven",
    "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  var TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function numberWords(n) {
    if (n < 20) return UNITS[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? " " + UNITS[n % 10] : "");
    if (n < 1000) return UNITS[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + numberWords(n % 100) : "");
    if (n < 1000000) {
      var rest = n % 1000;
      return numberWords(Math.floor(n / 1000)) + " thousand" + (rest ? (rest < 100 ? " and " : " ") + numberWords(rest) : "");
    }
    return String(n);
  }
  var NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

  /** French: letters keep their accents for display; comparison ignores them (see wordsFr). */
  function stripAccents(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/œ/g, "oe")
      .replace(/æ/g, "ae");
  }
  /** French words, lower case, accents kept: "L’été arrive." -> ["l", "été", "arrive"]. */
  function rawWordsFr(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFC")
      .replace(/[‘’ʼ`]/g, "'")
      .replace(/'/g, "' ") // l'été -> l + été, so "l ete" and "l'ete" compare the same
      .replace(/-/g, " ")
      .replace(/[^a-z0-9'àâäéèêëîïôöùûüÿçœæ ]+/g, " ")
      .split(/\s+/)
      .map(function (w) {
        return w.replace(/^'+|'+$/g, "");
      })
      .filter(Boolean);
  }
  /* A student may type "12" for "douze": accept digits 0-20. */
  var FR_NUMBERS = ["zero", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix",
    "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix sept", "dix huit", "dix neuf", "vingt"];
  /** French comparison words: like rawWordsFr, but accent-insensitive. */
  function wordsFr(s) {
    var out = [];
    rawWordsFr(s).forEach(function (w) {
      w = stripAccents(w);
      if (/^\d+$/.test(w) && FR_NUMBERS[+w]) {
        FR_NUMBERS[+w].split(" ").forEach(function (p) {
          out.push(p);
        });
      } else {
        out.push(w);
      }
    });
    return out;
  }

  /** Words for comparison: lower case, no punctuation, contractions expanded. */
  function words(s, lang) {
    if (lang === "fr") return wordsFr(s);
    var out = [];
    String(s || "")
      .toLowerCase()
      .replace(/[‘’ʼ`]/g, "'")
      .replace(/(\d),(?=\d{3}\b)/g, "$1")
      .replace(/-/g, " ")
      .replace(/[^a-z0-9' ]+/g, " ")
      .split(/\s+/)
      .forEach(function (w) {
        w = w.replace(/^'+|'+$/g, "");
        if (!w) return;
        if (/^\d+$/.test(w) && +w < 1000000) w = NUMBERS[+w] || numberWords(+w);
        if (w === "cannot") w = "can not";
        var exp = CONTRACTIONS[w];
        if (exp === "cannot") exp = "can not";
        var parts = (exp || w).split(" ");
        if (exp && /'(s|d)$/.test(w)) parts[parts.length - 1] = EITHER[parts[parts.length - 1]] || parts[parts.length - 1];
        parts.forEach(function (p) {
          out.push(p);
        });
      });
    return out;
  }

  /** Display tokens of the real phrase, each with its comparison words. */
  function displayTokens(text, lang) {
    return text.split(/\s+/).map(function (tok) {
      return { shown: tok, norm: words(tok, lang) };
    });
  }

  /** Longest common subsequence: which expected words did the student get? */
  function matchedFlags(expected, typed) {
    var n = expected.length;
    var m = typed.length;
    var dp = [];
    for (var i = 0; i <= n; i++) {
      dp.push(new Array(m + 1).fill(0));
    }
    for (i = n - 1; i >= 0; i--) {
      for (var j = m - 1; j >= 0; j--) {
        dp[i][j] = sameWord(expected[i], typed[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    var flags = new Array(n).fill(false);
    i = 0;
    j = 0;
    while (i < n && j < m) {
      if (sameWord(expected[i], typed[j])) {
        flags[i] = true;
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        i++;
      } else {
        j++;
      }
    }
    return flags;
  }

  /* ---------- speech ---------- */

  var synth = window.speechSynthesis || null;
  var VOICE_PREF_KEY = "andronicus_dictation_voice";

  /* Browsers don't say whether a voice is male or female, so go by known names
     (Chrome, Edge, macOS/iOS, Windows). If nothing matches, the pitch is shifted instead. */
  var MALE = /\b(male|thomas|jacques|nicolas|henri|remy|rémy|paul|alain|claude|antoine|jerome|jérôme|yves|daniel|arthur|oliver|george|ryan|thomas|alfie|elliot|ethan|noah|harry|fred|alex|aaron|tom|evan|rishi|gordon|lee|david|mark|guy|christopher|eric|roger|steffan|brian|andrew|davis|tony|jason|ralph)\b/i;
  var FEMALE = /\b(female|amelie|amélie|audrey|aurelie|aurélie|marie|virginie|denise|eloise|éloise|vivienne|julie|hortense|josephine|joséphine|brigitte|celine|céline|coralie|sylvie|kate|serena|stephanie|martha|moira|sonia|libby|maisie|hazel|susan|bella|hollie|abbie|olivia|mia|samantha|victoria|karen|tessa|fiona|allison|ava|nicky|zoe|zira|aria|jenny|michelle|emma|ana|sara|nancy|amber|ashley|cora|elizabeth|jane|catherine|natasha|emily|siri)\b/i;

  function getGender() {
    try {
      var g = localStorage.getItem(VOICE_PREF_KEY);
      if (g === "male" || g === "female") return g;
    } catch (e) {}
    return "female";
  }
  function setGender(g) {
    try {
      localStorage.setItem(VOICE_PREF_KEY, g);
    } catch (e) {}
  }

  /* Accent for the English course: neutral (default), American, Irish or British. */
  var ACCENT_PREF_KEY = "andronicus_dictation_accent";
  var ACCENTS = ["neutral", "us", "ie", "gb"];
  function getAccent() {
    try {
      var a = localStorage.getItem(ACCENT_PREF_KEY);
      if (ACCENTS.indexOf(a) >= 0) return a;
    } catch (e) {}
    return "neutral";
  }
  function setAccent(a) {
    try {
      localStorage.setItem(ACCENT_PREF_KEY, a);
    } catch (e) {}
  }
  /* Which device-voice locales suit each accent, best first (used when the human-sounding voices aren't available). */
  var ACCENT_LOCALES = {
    neutral: ["en-ca", "en-us", "en-gb", "en-ie", "en-au", "en-nz"],
    us: ["en-us", "en-ca"],
    ie: ["en-ie", "en-gb"],
    gb: ["en-gb", "en-ie", "en-au"],
  };

  function langOf(v) {
    return String(v.lang || "").replace("_", "-").toLowerCase();
  }
  function genderOf(v) {
    var n = String(v.name || "");
    if (/female/i.test(n)) return "female";
    if (MALE.test(n)) return "male";
    if (FEMALE.test(n)) return "female";
    if (/^google/i.test(n)) return "female"; // "Google français", "Google US English" are women's voices
    return "";
  }

  /** Best voice in the course language ("en" or "fr") for the chosen gender; `exact` says whether the gender really matched. */
  function pickVoice(gender, lang) {
    if (!synth) return { voice: null, exact: false };
    lang = lang === "fr" ? "fr" : "en";
    var list = (synth.getVoices() || []).filter(function (v) {
      return langOf(v).indexOf(lang) === 0;
    });
    /* Voice quality comes first: modern "natural"/neural voices sound like a real person,
       older built-in voices sound robotic. Accent only breaks ties between similar voices. */
    function score(v) {
      var n = String(v.name || "");
      var l = langOf(v);
      var s = 0;
      if (/natural|neural|premium|enhanced|siri/i.test(n)) s += 100;      // Edge "Online (Natural)", Apple Premium/Enhanced
      else if (/online/i.test(n)) s += 90;                                 // Microsoft online voices
      else if (/^google/i.test(n)) s += 70;                                // Chrome's Google voices
      else if (/^(daniel|serena|kate|oliver|martha|arthur|stephanie|moira|karen|samantha|ava|tom|allison|susan|thomas|amélie|amelie|audrey|aurélie|aurelie|marie)\b/i.test(n)) s += 40; // decent Apple voices
      else if (/^microsoft (george|hazel|susan|david|zira|mark)\b/i.test(n)) s += 5; // old Windows desktop voices (robotic)
      if (/espeak|festival|pico|mbrola/i.test(n)) s -= 80;
      if (v.localService === false) s += 10;                               // cloud voices are usually more natural
      if (l === "fr-fr") s += 20;
      else if (l === "fr-ca" || l === "fr-be" || l === "fr-ch") s += 12;
      if (l === "en-gb") s += 20;
      else if (l === "en-ie") s += 18;
      else if (l === "en-us") s += 12;
      else if (l === "en-au" || l === "en-ca" || l === "en-nz") s += 8;
      if (/novelty|whisper|bells|bubbles|cellos|zarvox|trinoids|bad news|good news|jester|organ|superstar|wobble|boing|albert|bahh|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy/i.test(n)) s -= 300;
      return s;
    }
    if (lang === "fr") {
      /* French: a natural voice with a France-French accent matters more than the gender,
         so the gender only adds a bonus (Chrome: Google français / Thomas; Mac: Thomas, Audrey…). */
      var top = null;
      var topScore = -Infinity;
      list.forEach(function (v) {
        var sc = score(v) + (langOf(v) === "fr-fr" ? 25 : 0) + (genderOf(v) === gender ? 50 : 0);
        if (sc > topScore) {
          top = v;
          topScore = sc;
        }
      });
      return { voice: top, exact: !top || genderOf(top) === gender || !genderOf(top) };
    }
    /* English: keep only voices with the chosen accent when the device has any. */
    var locs = ACCENT_LOCALES[getAccent()] || ACCENT_LOCALES.neutral;
    var withAccent = list.filter(function (v) {
      return locs.indexOf(langOf(v)) >= 0;
    });
    var pref = locs[0];
    var strict = withAccent.filter(function (v) {
      return langOf(v) === pref;
    });
    if (strict.length) list = strict;
    else if (withAccent.length) list = withAccent;
    var best = null;
    var bestAny = null;
    list.forEach(function (v) {
      var sc = score(v);
      if (!bestAny || sc > score(bestAny)) bestAny = v;
      if (genderOf(v) === gender && (!best || sc > score(best))) best = v;
    });
    return best ? { voice: best, exact: true } : { voice: bestAny, exact: false };
  }
  if (synth) {
    synth.getVoices();
    if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", function () {});
  }

  /* ---------- human-sounding voices (/api/tts, Azure neural voices) ----------
     Each sentence is fetched once as an mp3, then cached. If the service isn't set up or fails,
     the device's own voices are used instead. */
  var neuralOff = false;
  var audioEl = null;
  function neuralVoiceKey(gender, lang) {
    if (lang === "fr") return "fr-" + gender;
    var a = getAccent();
    return "en-" + (a === "neutral" ? "neutral" : a) + "-" + gender;
  }
  function stopAudio() {
    if (audioEl) {
      try {
        audioEl.onended = audioEl.onerror = null;
        audioEl.pause();
      } catch (e) {}
    }
  }
  function speakNeural(text, rate, gender, onStart, onEnd, lang, fallback) {
    stopAudio();
    if (synth) synth.cancel();
    var url =
      "/api/tts?v=" + encodeURIComponent(neuralVoiceKey(gender, lang)) +
      "&r=" + (rate < RATE_NORMAL ? "slow" : "normal") +
      "&t=" + encodeURIComponent(text);
    var a = new Audio();
    audioEl = a;
    var started = false;
    var failed = false;
    function fail() {
      if (failed || started) return;
      failed = true;
      neuralOff = true;
      fallback();
    }
    a.preload = "auto";
    a.onplaying = function () {
      if (started) return;
      started = true;
      if (onStart) onStart();
    };
    a.onended = function () {
      if (onEnd) onEnd();
    };
    a.onerror = function () {
      if (started) {
        if (onEnd) onEnd();
      } else fail();
    };
    a.src = url;
    var p = a.play();
    if (p && typeof p.catch === "function") {
      p.catch(function (err) {
        // Autoplay refusal isn't a broken service: let the device voice speak this time only.
        if (err && err.name === "NotAllowedError") {
          if (!started && !failed) {
            failed = true;
            fallback();
          }
        } else fail();
      });
    }
    return true;
  }

  function speak(text, rate, gender, onStart, onEnd, lang) {
    if (!neuralOff && typeof Audio !== "undefined" && location.protocol.indexOf("http") === 0) {
      return speakNeural(text, rate, gender, onStart, onEnd, lang, function () {
        speakDevice(text, rate, gender, onStart, onEnd, lang);
      });
    }
    return speakDevice(text, rate, gender, onStart, onEnd, lang);
  }

  function speakDevice(text, rate, gender, onStart, onEnd, lang) {
    if (!synth) return false;
    stopAudio();
    synth.cancel();
    var picked = pickVoice(gender, lang);
    var u = new SpeechSynthesisUtterance(text);
    if (picked.voice) u.voice = picked.voice;
    u.lang = picked.voice ? picked.voice.lang : lang === "fr" ? "fr-FR" : "en-GB";
    u.rate = rate;
    /* No voice of the right gender on this device: shift the pitch instead. */
    if (!picked.exact) {
      var g = picked.voice ? genderOf(picked.voice) : "";
      if (gender === "male" && g !== "male") u.pitch = 0.9;
      if (gender === "female" && g !== "female") u.pitch = 1.07;
    }
    u.onstart = onStart || null;
    u.onend = u.onerror = onEnd || null;
    synth.speak(u);
    return true;
  }

  /* ---------- state ---------- */

  function freshLevel() {
    return { pos: 0, best: 0, earned: {}, revealed: {}, solved: {}, hints: {} };
  }

  function normaliseLevel(s, total) {
    var st = freshLevel();
    if (!s || typeof s !== "object") return st;
    st.pos = Math.max(0, Math.floor(+s.pos || 0));
    st.best = Math.max(st.pos, Math.floor(+s.best || 0));
    ["earned", "revealed", "solved", "hints"].forEach(function (k) {
      st[k] = s[k] && typeof s[k] === "object" ? s[k] : {};
    });
    var max = Math.max(0, total - 1);
    if (st.pos > max) st.pos = max;
    if (st.best > max) st.best = max;
    return st;
  }

  /* ---------- view ---------- */

  /** Hint: first letter of every word, the rest as blanks — "Bonjour, je m'appelle Paul." -> "B______, j_ m'a______ P___." */
  function hintText(text) {
    return String(text).replace(/[A-Za-zÀ-ÖØ-öø-ÿŒœ]+/g, function (w) {
      return w.charAt(0) + "_".repeat(w.length - 1);
    });
  }

  var FR_ACCENTS = ["é", "è", "ê", "à", "â", "ç", "ù", "û", "î", "ï", "ô", "œ", "ë"];

  function mount(panel, level, api) {
    var lang = String(level).indexOf("fr-") === 0 ? "fr" : "en";
    var t = api.t;
    var list = phrases(level);
    var all = api.loadState() || {};
    var state = normaliseLevel(all[level], list.length);
    var settingsOpen = false;
    var phase = "typing"; // typing | wrong | done
    var lastTyped = "";
    var accentNote = ""; // French: shown once after a correct answer with accent slips

    var root = el("div", "dict");
    panel.innerHTML = "";
    panel.appendChild(root);

    function save() {
      var cur = api.loadState() || {};
      cur[level] = state;
      api.saveState(cur);
    }

    function current() {
      return list[state.pos];
    }

    function solvedCount() {
      return Object.keys(state.solved).length + Object.keys(state.revealed).filter(function (k) {
        return !state.solved[k];
      }).length;
    }

    function goTo(i) {
      if (i < 0 || i > state.best || i >= list.length) return;
      stopAudio();
      if (synth) synth.cancel();
      state.pos = i;
      var k = String(i);
      phase = state.solved[k] || state.revealed[k] ? "done" : "typing";
      lastTyped = "";
      save();
      render(true);
    }

    function advanceBest() {
      if (state.best <= state.pos && state.pos < list.length - 1) state.best = state.pos + 1;
    }

    var input, playBtn, slowBtn, feedback;

    /** Voice and accent, folded away: set once, then out of the way. */
    function voiceSettings() {
      var box = el("details", "dict__settings");
      box.open = settingsOpen;
      box.addEventListener("toggle", function () {
        settingsOpen = box.open;
      });
      var sum = el("summary");
      function label() {
        sum.textContent =
          t("dict_voice") + " : " + t(getGender() === "male" ? "dict_voice_male" : "dict_voice_female") +
          (lang === "en" ? " · " + t("dict_accent_" + getAccent()) : "");
      }
      label();
      box.appendChild(sum);
      function group(name, values, current, text, choose) {
        var seg = el("div", "dict__voice");
        seg.setAttribute("role", "group");
        seg.setAttribute("aria-label", name);
        values.forEach(function (v) {
          var b = el("button", "dict__voicebtn" + (current() === v ? " is-on" : ""), text(v));
          b.type = "button";
          b.setAttribute("aria-pressed", current() === v ? "true" : "false");
          b.addEventListener("click", function () {
            choose(v);
            seg.querySelectorAll(".dict__voicebtn").forEach(function (x) {
              x.classList.toggle("is-on", x === b);
              x.setAttribute("aria-pressed", x === b ? "true" : "false");
            });
            label();
            play(RATE_NORMAL, playBtn);
          });
          seg.appendChild(b);
        });
        box.appendChild(seg);
      }
      group(t("dict_voice"), ["female", "male"], getGender, function (g) {
        return t(g === "male" ? "dict_voice_male" : "dict_voice_female");
      }, setGender);
      if (lang === "en") {
        group(t("dict_accent"), ACCENTS, getAccent, function (a) {
          return t("dict_accent_" + a);
        }, setAccent);
      }
      return box;
    }

    function render(autoFocus) {
      root.innerHTML = "";
      if (!list.length) return;
      var p = current();
      var key = String(p.idx);

      /* header: navigation + progress */
      var head = el("div", "dict__head");
      var nav = el("div", "dict__nav");
      var prev = el("button", "dict__navbtn", "‹");
      prev.type = "button";
      prev.setAttribute("aria-label", t("dict_prev"));
      prev.disabled = state.pos <= 0;
      prev.addEventListener("click", function () {
        goTo(state.pos - 1);
      });
      var title = el("div", "dict__title");
      title.appendChild(el("strong", null, t("dict_phrase", { n: String(state.pos + 1) })));
      title.appendChild(el("span", "dict__of", t("dict_of", { t: String(list.length) })));
      var next = el("button", "dict__navbtn", "›");
      next.type = "button";
      next.setAttribute("aria-label", t("dict_next"));
      next.disabled = state.pos >= state.best || state.pos >= list.length - 1;
      next.addEventListener("click", function () {
        goTo(state.pos + 1);
      });
      nav.appendChild(prev);
      nav.appendChild(title);
      nav.appendChild(next);
      head.appendChild(nav);
      head.appendChild(el("p", "dict__sub", t("dict_progress", { n: String(solvedCount()), t: String(list.length) })));
      root.appendChild(head);

      /* card */
      var card = el("div", "dict__card");
      var settings = synth ? voiceSettings() : null;

      if (!synth) {
        card.appendChild(el("p", "dict__warn", t("dict_no_speech")));
      }

      var players = el("div", "dict__players");
      playBtn = el("button", "dict__play");
      playBtn.type = "button";
      playBtn.innerHTML =
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
      playBtn.appendChild(el("span", null, t("dict_listen")));
      playBtn.disabled = !synth;
      playBtn.addEventListener("click", function () {
        play(RATE_NORMAL, playBtn);
      });
      slowBtn = el("button", "dict__slow", t("dict_slow"));
      slowBtn.type = "button";
      slowBtn.disabled = !synth;
      slowBtn.addEventListener("click", function () {
        play(RATE_SLOW, slowBtn);
      });
      players.appendChild(playBtn);
      players.appendChild(slowBtn);
      card.appendChild(players);

      if (phase === "done") {
        renderAnswer(card, p, null, true);
        var earnedHere = state.earned[key];
        card.appendChild(
          el(
            "p",
            "dict__msg " + (state.solved[key] ? "is-good" : "is-info"),
            state.solved[key]
              ? accentNote
                ? accentNote
                : earnedHere
                ? t("dict_solved_points", { n: String(earnedHere) })
                : t("dict_solved")
              : t("dict_revealed_note")
          )
        );
        var doneBtns = el("div", "dict__btns");
        if (state.pos < list.length - 1) {
          var nb = el("button", "dict__btn dict__btn--primary", t("dict_next_phrase"));
          nb.type = "button";
          nb.addEventListener("click", function () {
            goTo(state.pos + 1);
          });
          doneBtns.appendChild(nb);
          setTimeout(function () {
            if (autoFocus) nb.focus();
          }, 0);
        } else {
          doneBtns.appendChild(el("p", "dict__msg is-good", t("dict_all_done")));
        }
        card.appendChild(doneBtns);
        if (settings) card.appendChild(settings);
        root.appendChild(card);
        renderFooter();
        return;
      }

      if (state.hints[key]) {
        var hintBox = el("p", "dict__hint");
        hintText(p.text)
          .split(/\s+/)
          .forEach(function (w) {
            hintBox.appendChild(el("span", "dict__hintword", w)); // one box per word, with clear gaps between
          });
        card.appendChild(hintBox);
      }

      var label = el("label", "dict__label", t("dict_type_label"));
      label.setAttribute("for", "dict-input-" + level);
      card.appendChild(label);
      input = el("textarea", "dict__input");
      input.id = "dict-input-" + level;
      input.rows = 2;
      input.setAttribute("autocomplete", "off");
      input.setAttribute("autocorrect", "off");
      input.setAttribute("autocapitalize", "off");
      input.setAttribute("spellcheck", "false");
      input.placeholder = t("dict_placeholder");
      input.value = lastTyped;
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          check();
        }
      });
      card.appendChild(input);

      /* French: accent buttons, for students typing on an English keyboard */
      if (lang === "fr") {
        var accents = el("div", "dict__accents");
        accents.setAttribute("role", "group");
        accents.setAttribute("aria-label", t("dict_accents_label"));
        FR_ACCENTS.forEach(function (ch) {
          var ab = el("button", "dict__accent", ch);
          ab.type = "button";
          ab.addEventListener("mousedown", function (e) {
            e.preventDefault(); // keep the cursor in the text box
          });
          ab.addEventListener("click", function () {
            if (!input) return;
            var a = input.selectionStart != null ? input.selectionStart : input.value.length;
            var b = input.selectionEnd != null ? input.selectionEnd : a;
            input.value = input.value.slice(0, a) + ch + input.value.slice(b);
            try {
              input.focus({ preventScroll: true });
              input.setSelectionRange(a + ch.length, a + ch.length);
            } catch (e) {}
          });
          accents.appendChild(ab);
        });
        card.appendChild(accents);
      }

      feedback = el("div", "dict__feedback");
      feedback.setAttribute("aria-live", "polite");
      card.appendChild(feedback);
      if (phase === "wrong") renderWrong(p, lastTyped);

      var btns = el("div", "dict__btns");
      var checkBtn = el("button", "dict__btn dict__btn--primary", t("dict_check"));
      checkBtn.type = "button";
      checkBtn.addEventListener("click", check);
      btns.appendChild(checkBtn);
      var reveal = el("button", "dict__btn", t("dict_show_answer"));
      reveal.type = "button";
      reveal.addEventListener("click", function () {
        if (!state.solved[key]) state.revealed[key] = 1;
        advanceBest();
        phase = "done";
        save();
        render(true);
      });
      if (!state.hints[key]) {
        var hintBtn = el("button", "dict__btn dict__btn--hint", t(hintCosts() ? "dict_hint_cost" : "wg_hint"));
        hintBtn.type = "button";
        hintBtn.addEventListener("click", useHint);
        btns.appendChild(hintBtn);
      }
      btns.appendChild(reveal);
      card.appendChild(btns);

      if (settings) card.appendChild(settings);
      root.appendChild(card);
      renderFooter();
      if (autoFocus) {
        setTimeout(function () {
          try {
            input.focus({ preventScroll: true });
          } catch (e) {}
        }, 0);
      }
    }

    function renderFooter() {
      if (api.signedIn && !api.signedIn()) {
        root.appendChild(el("p", "dict__note", t("dict_signin")));
      }
    }

    function play(rate, btn) {
      var p = current();
      speak(
        p.text,
        rate,
        getGender(),
        function () {
          btn.classList.add("is-playing");
        },
        function () {
          btn.classList.remove("is-playing");
        },
        lang
      );
      if (input) {
        try {
          input.focus({ preventScroll: true });
        } catch (e) {}
      }
    }

    /** Shows the real phrase, with the words the student missed highlighted. */
    function renderAnswer(container, p, flags, allGood) {
      var box = el("p", "dict__answer");
      var toks = displayTokens(p.text, lang);
      var cursor = 0;
      toks.forEach(function (tok, i) {
        var ok = true;
        if (flags) {
          for (var k = 0; k < tok.norm.length; k++) if (!flags[cursor + k]) ok = false;
        }
        cursor += tok.norm.length;
        var span = el("span", "dict__word" + (allGood ? "" : ok ? " is-ok" : " is-miss"), tok.shown);
        box.appendChild(span);
        if (i < toks.length - 1) box.appendChild(document.createTextNode(" "));
      });
      container.appendChild(box);
    }

    function renderWrong(p, typed) {
      feedback.innerHTML = "";
      var expected = words(p.text, lang);
      var flags = matchedFlags(expected, words(typed, lang));
      var right = flags.filter(Boolean).length;
      feedback.appendChild(
        el("p", "dict__msg is-bad", t("dict_almost", { n: String(right), t: String(expected.length) }))
      );
      /* Only the shape, not the words: blanks for missed words so they listen again. */
      var hintBox = el("p", "dict__answer dict__answer--hint");
      var toks = displayTokens(p.text, lang);
      var cursor = 0;
      toks.forEach(function (tok, i) {
        var ok = true;
        for (var k = 0; k < tok.norm.length; k++) if (!flags[cursor + k]) ok = false;
        cursor += tok.norm.length;
        var span = el("span", "dict__word " + (ok ? "is-ok" : "is-blank"), ok ? tok.shown : "_".repeat(Math.max(3, tok.shown.length)));
        hintBox.appendChild(span);
        if (i < toks.length - 1) hintBox.appendChild(document.createTextNode(" "));
      });
      feedback.appendChild(hintBox);
      feedback.appendChild(el("p", "dict__tip", t("dict_try_again")));
    }

    function check() {
      var p = current();
      var key = String(p.idx);
      var typed = input ? input.value : "";
      if (!words(typed, lang).length) {
        feedback.innerHTML = "";
        feedback.appendChild(el("p", "dict__msg is-info", t("dict_empty")));
        return;
      }
      lastTyped = typed;
      var expected = words(p.text, lang);
      var got = words(typed, lang);
      var perfect = expected.length === got.length && expected.every(function (w, i) {
        return sameWord(w, got[i]);
      });
      if (!perfect) {
        phase = "wrong";
        renderWrong(p, typed);
        if (input) {
          input.classList.remove("is-shake");
          void input.offsetWidth;
          input.classList.add("is-shake");
        }
        return;
      }
      state.solved[key] = 1;
      if (api.onSolved) api.onSolved();
      var pts = 0;
      if (!state.earned[key] && !state.revealed[key] && api.signedIn && api.signedIn()) {
        pts = POINTS[p.diff];
        state.earned[key] = pts;
        api.addPoints(pts);
      }
      advanceBest();
      phase = "done";
      save();
      /* French: right words but an accent missing or wrong — accept it, and point out the spelling. */
      accentNote = "";
      if (lang === "fr") {
        var want = rawWordsFr(p.text);
        var have = rawWordsFr(typed);
        var off = want.filter(function (w, i) {
          return have[i] !== w;
        });
        if (off.length) {
          accentNote = pts
            ? t("dict_accent_note_points", { n: String(pts), w: off.join(", ") })
            : t("dict_accent_note", { w: off.join(", ") });
        }
      }
      render(true);
      accentNote = "";
    }

    function hintCosts() {
      return !!(api.signedIn && api.signedIn() && api.pointsAvailable && api.pointsAvailable() >= HINT_COST);
    }

    /** Hint: costs 1 point (once per phrase), shows the first letter of every word. */
    function useHint() {
      var p = current();
      var key = String(p.idx);
      if (state.hints[key]) return;
      function tell(msg) {
        if (!feedback) return;
        feedback.innerHTML = "";
        feedback.appendChild(el("p", "dict__msg is-info", msg));
      }
      // A hint costs a point; with no points (or no account) it is free, so nobody gets stuck.
      var paid = hintCosts();
      lastTyped = input ? input.value : lastTyped;
      if (paid) api.addPoints(-HINT_COST);
      state.hints[key] = 1;
      save();
      render(true);
      if (paid) tell(t("dict_hint_used"));
    }

    function startPhase() {
      var k = String(current() ? current().idx : 0);
      phase = state.solved[k] || state.revealed[k] ? "done" : "typing";
    }
    startPhase();

    return {
      render: function () {
        var fresh = api.loadState() || {};
        state = normaliseLevel(fresh[level], list.length);
        startPhase();
        render(false);
      },
      stop: function () {
        stopAudio();
        if (synth) synth.cancel();
      },
    };
  }

  function count(level) {
    return (RAW[level] || []).length;
  }

  /* The same voices, for any game that wants to say a word. */
  window.AndVoice = {
    /** Is there a voice on this device that sounds like a person? (Robotic ones are never offered.) */
    natural: function (lang) {
      var v = pickVoice(getGender(), lang).voice;
      return !!v && (v.localService === false ||
        /natural|neural|premium|enhanced|siri|online|^google|^(daniel|serena|kate|oliver|martha|arthur|stephanie|moira|karen|samantha|ava|tom|allison|susan|thomas|amélie|amelie|audrey|aurélie|aurelie|marie|jacques)\b/i.test(v.name));
    },
    say: function (text, lang) {
      speakDevice(text, 0.95, getGender(), null, null, lang);
    },
  };
  window.AndronicusDictation = { mount: mount, count: count, words: words };
})();
