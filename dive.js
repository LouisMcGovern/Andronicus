/* La Grande Plongée / Deep Dive — a daily rare-answer word game (replaces the Progress section).
 *
 * Every day: 7 prompts (the same for everyone on the same course and level), 25 seconds each.
 * Any valid answer counts, but the RARER the answer, the more points it scores:
 *   Sardine 10 · Show-off 15 · Shoal 30 · Rare pearl 60 · Abyss 85 · One in a million 100.
 * Each point takes the submarine 10 m deeper (a perfect dive = 7,000 m), through the real ocean zones.
 * Also: free practice by theme, the archive of past dives, and a pass-the-phone party mode.
 *
 * window.AndDive.mount(panel, ctx)
 *   ctx = { course: "en" | "fr", level: base level, lang(): "fr" | "en",
 *           load(): state | null, save(state), award(n) -> bool (false for guests), signedIn() }
 * Answer data: dive-data-<course>.js (loaded on first use), built by build_dive.py.
 */
(function () {
  "use strict";

  var PER_DIVE = 7;
  var SECONDS = 25;
  var PARTY_SECONDS = 15;
  var PARTY_LIVES = 3;
  var LEVELS = ["beginner", "intermediate", "advanced"];

  /* ---------------------------------------------------------------- text */
  var S = {
    fr: {
      title: "La Grande Plongée",
      tagline: "Trouve la réponse que personne d'autre ne donnera. Plus elle est rare, plus tu descends profond.",
      daily: "Plongée du jour",
      dailySub: "7 questions · 25 secondes chacune · la même pour tout le monde",
      dive: "Plonger",
      resume: "Reprendre la plongée ({n}/7)",
      doneToday: "Plongée du jour terminée",
      nextIn: "Prochaine plongée dans {t}",
      seeAnswers: "Voir mes réponses",
      streak: "Série", best: "Record", dives: "Plongées", avg: "Moyenne",
      days: "jours", day: "jour",
      practice: "Entraînement libre", practiceSub: "Choisis un thème, plonge autant que tu veux (sans points).",
      archive: "Archives", archiveSub: "Rejoue les plongées des jours passés (sans points).",
      party: "Fête des poissons-globes", partySub: "2 à 6 joueurs sur un même téléphone. Ne perds pas tes poissons-globes !",
      rules: "Comment jouer", rulesSub: "Les règles et les paliers de rareté.",
      back: "← Retour",
      question: "Question {n} / 7",
      typeHere: "Ta réponse en anglais…",
      typeHereFr: "Ta réponse en français…",
      go: "Valider",
      skip: "Passer",
      notInList: "Pas dans notre liste. Essaie autre chose !",
      tooShort: "Écris un mot.",
      corrected: "On a compris « {w} ».",
      timeUp: "Temps écoulé !",
      skipped: "Question passée.",
      next: "Question suivante →",
      finish: "Voir mon résultat →",
      common: "Les plus courantes",
      rareFinds: "Pépites rares",
      yourAnswer: "Ta réponse",
      points: "points",
      depth: "Profondeur",
      score: "Score",
      reached: "Tu as atteint la {z}.",
      shareBtn: "Copier mon résultat",
      copied: "Copié ! Colle-le où tu veux.",
      copyFail: "Impossible de copier ici.",
      leaderboard: "+{n} points au classement",
      guestPoints: "Connecte-toi pour gagner des points au classement.",
      alreadyAwarded: "Points déjà gagnés aujourd'hui.",
      newBest: "Nouveau record !",
      chooseTheme: "Choisis un thème",
      allThemes: "Tous les thèmes",
      startPractice: "Plonger",
      practiceResult: "Plongée d'entraînement terminée",
      archiveResult: "Plongée des archives terminée",
      noArchive: "Pas encore de plongées passées.",
      played: "jouée", notPlayed: "pas jouée",
      replay: "Rejouer",
      partyPlayers: "Joueurs",
      addPlayer: "+ Ajouter un joueur",
      player: "Joueur {n}",
      startParty: "Lancer la fête",
      partyTurn: "À toi, {p} !",
      partyCategory: "Catégorie",
      partyUsed: "Déjà dit",
      partyAlready: "Déjà dit ! Trouve autre chose.",
      partyPop: "Pop ! {p} perd un poisson-globe.",
      partyOut: "{p} est éliminé·e !",
      partyWin: "{p} gagne la fête !",
      partyAgain: "Rejouer",
      partyNewCat: "Nouvelle catégorie !",
      giveUp: "J'abandonne",
      remove: "Retirer",
      tiers: "Les paliers",
      rulesText: [
        "Chaque jour, 7 questions ouvertes : « Nomme un fruit », « Un mot qui finit par -TION »…",
        "Tu as 25 secondes par question. Si ta réponse n'est pas dans notre liste, tu peux réessayer tant que le temps n'est pas écoulé.",
        "Toutes les bonnes réponses comptent, mais les réponses rares valent beaucoup plus que les évidentes.",
        "Chaque point te fait descendre de 10 mètres. Une plongée parfaite = 700 points = 7 000 m.",
        "La plongée du jour te rapporte des points au classement (ton score ÷ 10). L'entraînement et les archives sont pour le plaisir.",
      ],
      zones: ["zone ensoleillée", "zone crépusculaire", "zone de minuit", "zone abyssale", "fosse océanique"],
      level: { beginner: "Débutant", intermediate: "Intermédiaire", advanced: "Avancé" },
      packs: { food: "Nourriture", animals: "Animaux", home: "Maison", people: "Les gens", world: "Le monde", words: "Mots & orthographe", grammar: "Grammaire", school: "École" },
      loading: "Chargement de l'océan…",
      zoneIn: "Tu entres dans la {z} !",
      zoneDepth: ["0 – 200 m", "200 – 1 000 m", "1 000 – 4 000 m", "4 000 – 6 000 m", "6 000 m et plus"],
      zoneFacts: [
        "La lumière du soleil arrive jusqu'ici : c'est là que vivent la plupart des poissons.",
        "Il fait presque noir. Certains animaux fabriquent leur propre lumière.",
        "Noir total. Les poissons-lanternes et les calmars géants vivent ici.",
        "L'eau est glaciale et la pression énorme. Bienvenue chez la baudroie !",
        "Les fosses les plus profondes de la planète. Presque personne n'arrive jusqu'ici !",
      ],
      collection: "Mon carnet de plongée",
      collectionSub: "Les créatures que tu as trouvées dans tes plongées du jour.",
      sound: "Son",
      passTo: "Passe le téléphone à {p}",
      ready: "Je suis prêt·e !",
      tierDesc: [
        "Une réponse que tout le monde donne.",
        "Elle a l'air rare… mais beaucoup de joueurs y pensent.",
        "Une bonne réponse, un peu moins évidente.",
        "Une réponse rare : bravo !",
        "Très peu de joueurs y pensent.",
        "La réponse la plus rare de toutes !",
      ],
    },
    en: {
      title: "Deep Dive",
      tagline: "Find the answer nobody else will give. The rarer it is, the deeper you go.",
      daily: "Today's dive",
      dailySub: "7 prompts · 25 seconds each · the same for everyone",
      dive: "Dive",
      resume: "Resume the dive ({n}/7)",
      doneToday: "Today's dive is done",
      nextIn: "Next dive in {t}",
      seeAnswers: "See my answers",
      streak: "Streak", best: "Best", dives: "Dives", avg: "Average",
      days: "days", day: "day",
      practice: "Free practice", practiceSub: "Pick a theme and dive as much as you like (no points).",
      archive: "Archive", archiveSub: "Replay the dives of past days (no points).",
      party: "Pufferfish party", partySub: "2 to 6 players on one phone. Don't lose your pufferfish!",
      rules: "How to play", rulesSub: "The rules and the rarity tiers.",
      back: "← Back",
      question: "Prompt {n} / 7",
      typeHere: "Your answer in English…",
      typeHereFr: "Your answer in French…",
      go: "Submit",
      skip: "Skip",
      notInList: "Not on our list. Try something else!",
      tooShort: "Type a word.",
      corrected: "We read « {w} ».",
      timeUp: "Time's up!",
      skipped: "Prompt skipped.",
      next: "Next prompt →",
      finish: "See my result →",
      common: "Most common",
      rareFinds: "Rare finds",
      yourAnswer: "Your answer",
      points: "points",
      depth: "Depth",
      score: "Score",
      reached: "You reached the {z}.",
      shareBtn: "Copy my result",
      copied: "Copied! Paste it anywhere.",
      copyFail: "Copying isn't possible here.",
      leaderboard: "+{n} leaderboard points",
      guestPoints: "Sign in to earn leaderboard points.",
      alreadyAwarded: "Points already earned today.",
      newBest: "New record!",
      chooseTheme: "Choose a theme",
      allThemes: "All themes",
      startPractice: "Dive",
      practiceResult: "Practice dive complete",
      archiveResult: "Archive dive complete",
      noArchive: "No past dives yet.",
      played: "played", notPlayed: "not played",
      replay: "Replay",
      partyPlayers: "Players",
      addPlayer: "+ Add a player",
      player: "Player {n}",
      startParty: "Start the party",
      partyTurn: "Your turn, {p}!",
      partyCategory: "Category",
      partyUsed: "Already said",
      partyAlready: "Already said! Find something else.",
      partyPop: "Pop! {p} loses a pufferfish.",
      partyOut: "{p} is out!",
      partyWin: "{p} wins the party!",
      partyAgain: "Play again",
      partyNewCat: "New category!",
      giveUp: "I give up",
      remove: "Remove",
      tiers: "The tiers",
      rulesText: [
        "Every day, 7 open prompts: « Name a fruit », « A word ending in -TION »…",
        "You have 25 seconds per prompt. If your answer isn't on our list, you can try again until time runs out.",
        "Every correct answer counts, but rare answers are worth far more than obvious ones.",
        "Each point takes you 10 metres deeper. A perfect dive = 700 points = 7,000 m.",
        "Today's dive earns leaderboard points (your score ÷ 10). Practice and the archive are just for fun.",
      ],
      zones: ["sunlight zone", "twilight zone", "midnight zone", "abyssal zone", "ocean trench"],
      level: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
      packs: { food: "Food", animals: "Animals", home: "Home", people: "People", world: "The world", words: "Words & spelling", grammar: "Grammar", school: "School" },
      loading: "Filling the ocean…",
      zoneIn: "You're entering the {z}!",
      zoneDepth: ["0 – 200 m", "200 – 1,000 m", "1,000 – 4,000 m", "4,000 – 6,000 m", "6,000 m and deeper"],
      zoneFacts: [
        "Sunlight reaches this far: most fish in the sea live here.",
        "It's almost dark. Some animals make their own light.",
        "Total darkness. Lanternfish and giant squid live here.",
        "Freezing water and huge pressure. Welcome to the anglerfish's home!",
        "The deepest trenches on the planet. Hardly anyone gets this far!",
      ],
      collection: "My dive log",
      collectionSub: "The creatures you've found in your daily dives.",
      sound: "Sound",
      passTo: "Pass the phone to {p}",
      ready: "I'm ready!",
      tierDesc: [
        "An answer everybody gives.",
        "It looks rare… but lots of players think of it.",
        "A good answer, a bit less obvious.",
        "A rare answer: well done!",
        "Very few players think of this.",
        "The rarest answer of all!",
      ],
    },
  };

  var TIERS = [
    { pts: 10, fr: "Sardine", en: "Sardine", emoji: "🐟", color: "#9fb3c8" },
    { pts: 15, fr: "Frimeur", en: "Show-off", emoji: "🐠", color: "#ff9d4d" },
    { pts: 30, fr: "Banc de poissons", en: "Shoal", emoji: "🐡", color: "#4fd1c5" },
    { pts: 60, fr: "Perle rare", en: "Rare pearl", emoji: "🦪", color: "#e9d8fd" },
    { pts: 85, fr: "Abysses", en: "Abyss", emoji: "🦑", color: "#9f7aea" },
    { pts: 100, fr: "Un sur un million", en: "One in a million", emoji: "🐋", color: "#f6c343" },
  ];

  /* Ocean zones (real names) and the colours of the water at each depth. */
  var ZONES = [0, 200, 1000, 4000, 6000];
  var WATER = [
    [0, "#8be3ff", "#2aa3dc"],
    [200, "#2b8fce", "#11609e"],
    [1000, "#124a85", "#08305c"],
    [4000, "#06203f", "#03122b"],
    [6000, "#030b1d", "#010612"],
    [7000, "#01040a", "#000000"],
  ];

  /* ---------------------------------------------------------------- art */
  var ART = {
    sub:
      '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M58 14 L58 4 L70 4" stroke="#3a3a3a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<rect x="44" y="12" width="28" height="16" rx="6" fill="#f5c400"/>' +
      '<path d="M12 40 C12 24 30 18 60 18 C92 18 110 26 110 40 C110 54 92 62 60 62 C30 62 12 56 12 40 Z" fill="#ffd60a"/>' +
      '<path d="M12 40 C12 50 20 56 34 59" stroke="#e0b400" stroke-width="3" fill="none"/>' +
      '<circle cx="44" cy="40" r="8" fill="#5cc8ff" stroke="#c99a00" stroke-width="3"/><circle cx="66" cy="40" r="8" fill="#5cc8ff" stroke="#c99a00" stroke-width="3"/><circle cx="88" cy="40" r="8" fill="#5cc8ff" stroke="#c99a00" stroke-width="3"/>' +
      '<circle cx="41" cy="37" r="2.5" fill="#e8f8ff"/><circle cx="63" cy="37" r="2.5" fill="#e8f8ff"/><circle cx="85" cy="37" r="2.5" fill="#e8f8ff"/>' +
      '<g class="dv-prop"><ellipse cx="6" cy="40" rx="3" ry="11" fill="#9a9a9a"/></g>' +
      '<path d="M110 40 L118 34 L118 46 Z" fill="#f5c400"/></svg>',
    sardine:
      '<svg viewBox="0 0 100 50" aria-hidden="true"><path d="M8 25 C25 8 60 8 82 25 C60 42 25 42 8 25 Z" fill="#b8c7d6"/><path d="M8 25 C25 12 60 12 82 25" stroke="#e8f0f7" stroke-width="3" fill="none"/>' +
      '<path d="M80 25 L98 12 L94 25 L98 38 Z" fill="#9fb3c8"/><circle cx="22" cy="23" r="3.2" fill="#1b2a3a"/><circle cx="21" cy="22" r="1" fill="#fff"/><path d="M34 18 L36 32" stroke="#93a8bd" stroke-width="1.5"/></svg>',
    showoff:
      '<svg viewBox="0 0 100 60" aria-hidden="true"><path d="M10 30 C22 8 62 6 78 30 C62 54 22 52 10 30 Z" fill="#ff8a2a"/><path d="M28 12 C34 22 34 38 28 48 L38 48 C44 38 44 22 38 12 Z" fill="#fff"/><path d="M56 12 C60 22 60 38 56 48 L64 46 C68 38 68 22 64 14 Z" fill="#fff"/>' +
      '<path d="M76 30 L96 14 L92 30 L96 46 Z" fill="#ff8a2a"/><path d="M28 12 C34 22 34 38 28 48" stroke="#1b1b1b" stroke-width="1.5" fill="none"/><circle cx="20" cy="27" r="3.4" fill="#1b1b1b"/><circle cx="19" cy="26" r="1.1" fill="#fff"/></svg>',
    shoal:
      '<svg viewBox="0 0 110 70" aria-hidden="true"><g fill="#4fd1c5"><path d="M10 20 C20 10 38 10 48 20 C38 30 20 30 10 20 Z"/><path d="M46 20 L56 12 L54 20 L56 28 Z"/>' +
      '<path d="M40 44 C50 34 68 34 78 44 C68 54 50 54 40 44 Z"/><path d="M76 44 L86 36 L84 44 L86 52 Z"/>' +
      '<path d="M8 56 C16 49 30 49 38 56 C30 63 16 63 8 56 Z" opacity=".8"/><path d="M36 56 L44 50 L42 56 L44 62 Z" opacity=".8"/>' +
      '<path d="M62 14 C70 7 84 7 92 14 C84 21 70 21 62 14 Z" opacity=".8"/><path d="M90 14 L98 8 L96 14 L98 20 Z" opacity=".8"/></g>' +
      '<g fill="#0d3b47"><circle cx="18" cy="19" r="2"/><circle cx="48" cy="43" r="2"/><circle cx="14" cy="55" r="1.6"/><circle cx="68" cy="13" r="1.6"/></g></svg>',
    pearl:
      '<svg viewBox="0 0 100 70" aria-hidden="true"><path d="M10 44 C20 64 80 64 90 44 Z" fill="#a98bc9"/><path d="M14 44 C30 54 70 54 86 44" stroke="#8a6fb0" stroke-width="2" fill="none"/>' +
      '<path d="M10 44 C14 18 86 18 90 44 C70 34 30 34 10 44 Z" fill="#c7b2e6"/><path d="M30 30 L34 40 M50 26 L50 38 M70 30 L66 40" stroke="#a98bc9" stroke-width="2"/>' +
      '<circle cx="50" cy="47" r="10" fill="#fdfbff"/><circle cx="46" cy="43" r="3.2" fill="#fff"/><circle class="dv-shine" cx="50" cy="47" r="14" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/></svg>',
    abyss:
      '<svg viewBox="0 0 110 80" aria-hidden="true"><path d="M30 4 C44 0 56 8 52 20" stroke="#5b4b7a" stroke-width="2.5" fill="none"/><circle class="dv-lure" cx="30" cy="5" r="5" fill="#b6ffea"/>' +
      '<path d="M14 46 C14 22 50 14 74 26 C90 34 92 54 76 64 C58 76 20 72 14 46 Z" fill="#3b2f5c"/>' +
      '<path d="M74 34 L100 22 L96 44 L100 66 L74 56 Z" fill="#2c2346"/>' +
      '<path d="M16 48 L22 54 L26 48 L30 55 L34 48 L38 56 L42 48 L46 55 L50 49" stroke="#f1f1f1" stroke-width="2.2" fill="none"/>' +
      '<circle cx="36" cy="34" r="6" fill="#fff4b8"/><circle cx="37" cy="34" r="3" fill="#1a1a1a"/></svg>',
    million:
      '<svg viewBox="0 0 130 80" aria-hidden="true"><path d="M8 44 C8 22 40 12 74 16 C102 20 114 34 112 46 C110 60 88 70 56 70 C26 70 8 60 8 44 Z" fill="#f6c343"/>' +
      '<path d="M10 50 C30 62 80 66 108 52 C96 66 70 72 50 70 C30 68 14 62 10 50 Z" fill="#fde7a1"/>' +
      '<path d="M110 40 C118 30 128 30 128 22 C122 30 116 30 112 34 Z M110 44 C120 50 128 56 126 64 C120 56 114 52 110 48 Z" fill="#e5a91f"/>' +
      '<circle cx="34" cy="38" r="3.4" fill="#5a3d00"/><circle cx="33" cy="37" r="1.1" fill="#fff"/><path d="M16 52 C26 56 36 56 44 52" stroke="#c78f0f" stroke-width="2" fill="none"/>' +
      '<g class="dv-spout" fill="#bfe9ff"><circle cx="50" cy="8" r="3"/><circle cx="44" cy="4" r="2"/><circle cx="56" cy="3" r="2"/></g></svg>',
    puffer:
      '<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#c98d00" stroke-width="2.4" stroke-linecap="round"><path d="M30 4 L30 10"/><path d="M30 50 L30 56"/><path d="M4 30 L10 30"/><path d="M50 30 L56 30"/><path d="M11 11 L15 15"/><path d="M45 45 L49 49"/><path d="M49 11 L45 15"/><path d="M11 49 L15 45"/></g>' +
      '<circle cx="30" cy="30" r="19" fill="#ffd34d"/><path d="M14 34 C20 44 40 44 46 34 C40 40 20 40 14 34 Z" fill="#fff1bd"/><circle cx="23" cy="25" r="3.4" fill="#1b1b1b"/><circle cx="37" cy="25" r="3.4" fill="#1b1b1b"/><circle cx="22" cy="24" r="1" fill="#fff"/><circle cx="36" cy="24" r="1" fill="#fff"/><ellipse cx="30" cy="35" rx="3.5" ry="2.5" fill="#d9822b"/></svg>',
    jelly:
      '<svg viewBox="0 0 40 60" aria-hidden="true"><path d="M4 22 C4 6 36 6 36 22 Z" fill="rgba(255,170,230,.75)"/><path d="M8 22 C8 34 12 40 10 52 M16 22 C16 36 20 42 18 56 M24 22 C24 36 20 42 22 56 M32 22 C32 34 28 40 30 52" stroke="rgba(255,190,240,.7)" stroke-width="1.8" fill="none"/></svg>',
    fish:
      '<svg viewBox="0 0 40 20" aria-hidden="true"><path d="M2 10 C10 2 24 2 32 10 C24 18 10 18 2 10 Z" fill="currentColor"/><path d="M31 10 L39 4 L37 10 L39 16 Z" fill="currentColor"/></svg>',
  };
  var TIER_ART = ["sardine", "showoff", "shoal", "pearl", "abyss", "million"];

  /* ---------------------------------------------------------------- helpers */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fmt(s, vars) {
    Object.keys(vars || {}).forEach(function (k) {
      s = s.split("{" + k + "}").join(vars[k]);
    });
    return s;
  }
  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }
  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function addDays(key, n) {
    var p = key.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + n);
    return dateKey(d);
  }
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    var a = arr.slice();
    rand = rand || Math.random;
    for (var i = a.length - 1; i > 0; i -= 1) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  function stripAccents(s) {
    return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae");
  }
  /** Comparison key: lower case, no accents, no spaces, hyphens or apostrophes. */
  function key(s) {
    return stripAccents(String(s || "").toLowerCase())
      .replace(/[’'`\-\s.]/g, "")
      .replace(/[^a-z0-9]/g, "");
  }
  function cleanInput(s, course) {
    var t = String(s || "")
      .toLowerCase()
      .replace(/[’`]/g, "'")
      .replace(/[!?.,;:"«»]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (course === "fr") t = t.replace(/^(le |la |les |l'|un |une |des |du |de la |de l'|d')/, "");
    else t = t.replace(/^(a |an |the |to |some )/, "");
    return t.trim();
  }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [];
    for (var j = 0; j <= b.length; j += 1) prev[j] = j;
    var prev2 = null;
    for (var i = 1; i <= a.length; i += 1) {
      var cur = [i];
      var best = i;
      for (var k = 1; k <= b.length; k += 1) {
        cur[k] = Math.min(prev[k] + 1, cur[k - 1] + 1, prev[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1));
        // Two letters swapped ("chickne") count as one mistake.
        if (prev2 && i > 1 && k > 1 && a[i - 1] === b[k - 2] && a[i - 2] === b[k - 1]) cur[k] = Math.min(cur[k], prev2[k - 2] + 1);
        if (cur[k] < best) best = cur[k];
      }
      if (best > max) return max + 1;
      prev2 = prev;
      prev = cur;
    }
    return prev[b.length];
  }
  function vibrate(p) {
    try {
      if (navigator.vibrate) navigator.vibrate(p);
    } catch (e) {}
  }
  function reduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* ---------------------------------------------------------------- sound */
  var audio = null;
  function soundOn() {
    try {
      return localStorage.getItem("andronicus_dive_sound") !== "off";
    } catch (e) {
      return true;
    }
  }
  function setSound(on) {
    try {
      localStorage.setItem("andronicus_dive_sound", on ? "on" : "off");
    } catch (e) {}
  }
  /** Tiny synthesised sounds: "bubble", "good", "rare", "bad", "tick", "pop", "zone". */
  function sfx(kind) {
    if (!soundOn()) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      var t0 = audio.currentTime;
      function tone(freq, start, dur, type, vol, slide) {
        var o = audio.createOscillator();
        var g = audio.createGain();
        o.type = type || "sine";
        o.frequency.setValueAtTime(freq, t0 + start);
        if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + start + dur);
        g.gain.setValueAtTime(0.0001, t0 + start);
        g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
        o.connect(g);
        g.connect(audio.destination);
        o.start(t0 + start);
        o.stop(t0 + start + dur + 0.05);
      }
      if (kind === "bubble") tone(380, 0, 0.12, "sine", 0.12, 900);
      else if (kind === "good") {
        tone(520, 0, 0.14, "triangle", 0.14);
        tone(780, 0.09, 0.18, "triangle", 0.12);
      } else if (kind === "rare") {
        [660, 880, 1100, 1320].forEach(function (f, i) {
          tone(f, i * 0.08, 0.3, "sine", 0.11);
        });
      } else if (kind === "bad") tone(220, 0, 0.22, "sawtooth", 0.06, 150);
      else if (kind === "tick") tone(1200, 0, 0.04, "square", 0.03);
      else if (kind === "pop") {
        tone(900, 0, 0.08, "square", 0.08, 200);
        tone(160, 0.05, 0.25, "sawtooth", 0.07, 60);
      } else if (kind === "zone") {
        tone(196, 0, 0.9, "sine", 0.1, 147);
        tone(294, 0.1, 0.9, "sine", 0.06, 220);
      }
    } catch (e) {}
  }

  /* ---------------------------------------------------------------- data */
  var loading = {};
  function loadData(course, cb) {
    var D = window.ANDRONICUS_DIVE_DATA || {};
    if (D[course]) return cb(D[course]);
    if (loading[course]) {
      loading[course].push(cb);
      return;
    }
    loading[course] = [cb];
    var s = document.createElement("script");
    s.src = "dive-data-" + course + ".js";
    s.onload = function () {
      var list = loading[course];
      loading[course] = null;
      list.forEach(function (f) {
        f((window.ANDRONICUS_DIVE_DATA || {})[course] || {});
      });
    };
    s.onerror = function () {
      var list = loading[course];
      loading[course] = null;
      list.forEach(function (f) {
        f(null);
      });
    };
    document.head.appendChild(s);
  }

  /** Index of a prompt's answers: key -> {w, tier}. Built once per prompt. */
  function indexOf(p) {
    if (p._index) return p._index;
    var idx = {};
    p.t.forEach(function (list, tier) {
      list.forEach(function (w) {
        var k = key(w);
        if (k && !(k in idx)) idx[k] = { w: w, tier: tier };
      });
    });
    p._index = idx;
    p._keys = Object.keys(idx);
    return idx;
  }

  /** Other spellings to try: plural -> singular, -ing/-ed -> base, British/American. */
  function variants(t) {
    var out = [t];
    function add(x) {
      if (x && out.indexOf(x) < 0) out.push(x);
    }
    var words = t.split(" ");
    var last = words[words.length - 1];
    var head = words.slice(0, -1).join(" ");
    function withLast(x) {
      return (head ? head + " " : "") + x;
    }
    if (/ies$/.test(last)) add(withLast(last.slice(0, -3) + "y"));
    if (/ves$/.test(last)) add(withLast(last.slice(0, -3) + "f"));
    if (/(ches|shes|xes|ses|zes|oes)$/.test(last)) add(withLast(last.slice(0, -2)));
    if (/s$/.test(last) && !/ss$/.test(last)) add(withLast(last.slice(0, -1)));
    if (/ing$/.test(last) && last.length > 5) {
      add(withLast(last.slice(0, -3)));
      add(withLast(last.slice(0, -3) + "e"));
      if (last.charAt(last.length - 4) === last.charAt(last.length - 5)) add(withLast(last.slice(0, -4)));
    }
    if (/ed$/.test(last) && last.length > 4) {
      add(withLast(last.slice(0, -2)));
      add(withLast(last.slice(0, -1)));
    }
    out.slice().forEach(function (x) {
      add(x.replace(/our\b/, "or"));
      add(x.replace(/or\b/, "our"));
      add(x.replace(/ise\b/, "ize"));
      add(x.replace(/ize\b/, "ise"));
      add(x.replace(/re\b/, "er"));
      add(x.replace(/er\b/, "re"));
      add(x.replace(/grey/, "gray"));
      add(x.replace(/gray/, "grey"));
      // French plurals and feminines
      add(x.replace(/x$/, ""));
      add(x.replace(/aux$/, "al"));
      add(x.replace(/e$/, ""));
      add(x.replace(/euse$/, "eur"));
      add(x.replace(/euse$/, "eux"));
      add(x.replace(/euses$/, "eux"));
      add(x.replace(/lle$/, "l"));
      add(x.replace(/ette$/, "et"));
      add(x.replace(/ère$/, "er"));
      add(x.replace(/ière$/, "ier"));
      add(x.replace(/rice$/, "eur"));
      add(x.replace(/onne$/, "on"));
      add(x.replace(/es$/, ""));
      add(x.replace(/sse$/, "s"));
      add(x.replace(/che$/, "c"));
      add(x.replace(/gue$/, "g"));
      add(x.replace(/ive$/, "if"));
      add(x.replace(/enne$/, "en"));
    });
    return out;
  }

  /**
   * Check an answer. Returns { ok, w, tier, corrected } or { ok: false }.
   * kind: "exact" (no guessing of forms or typos), "phrasal:up", "colloc:make", "colloc:avoir"…
   */
  function check(p, raw, course) {
    var idx = indexOf(p);
    var t = cleanInput(raw, course);
    if (!t) return { ok: false, empty: true };
    var kind = p.kind || "";
    var tries = [t];
    if (kind.indexOf("phrasal:") === 0) {
      var part = kind.split(":")[1];
      if (t.split(" ").indexOf(part) < 0) tries.push(t + " " + part);
    }
    if (kind.indexOf("colloc:") === 0) {
      var verb = kind.split(":")[1];
      var re = new RegExp("^" + verb + "\\s+");
      var noVerb = t.replace(re, "").replace(/^(a|an|the|your|my) /, "");
      tries.push(noVerb);
      if (course === "fr") tries.push(verb + " " + t);
    }
    var exact = kind === "exact";
    var all = [];
    tries.forEach(function (x) {
      (exact ? [x] : variants(x)).forEach(function (v) {
        if (all.indexOf(v) < 0) all.push(v);
      });
    });
    for (var i = 0; i < all.length; i += 1) {
      var hit = idx[key(all[i])];
      if (hit) return { ok: true, w: hit.w, tier: hit.tier, corrected: false };
    }
    if (exact) return { ok: false };
    // Small typos: 1 letter for words of 5+, 2 letters for 9+. Only if one answer is clearly closest.
    var k0 = key(tries[tries.length - 1]);
    var kt = key(t);
    var maxD = kt.length >= 9 ? 2 : kt.length >= 5 ? 1 : 0;
    if (!maxD) return { ok: false };
    var best = null;
    var bestD = maxD + 1;
    var tie = false;
    p._keys.forEach(function (k) {
      if (Math.abs(k.length - kt.length) > maxD) return;
      var d = Math.min(lev(kt, k, maxD), k0 !== kt ? lev(k0, k, maxD) : maxD + 1);
      if (d < bestD) {
        bestD = d;
        best = k;
        tie = false;
      } else if (d === bestD) tie = true;
    });
    if (best && bestD <= maxD && !tie) return { ok: true, w: idx[best].w, tier: idx[best].tier, corrected: true };
    return { ok: false };
  }

  /** Prompts for one day: the same for everyone on this course and level. Mixes themes. */
  function pickPrompts(data, level, seedText, n, pack) {
    var pool = (data[level] || []).slice();
    var li = LEVELS.indexOf(level);
    // Small levels borrow from the levels next to them.
    for (var step = 1; pool.length < n * 2 && step < 3; step += 1) {
      [li - step, li + step].forEach(function (j) {
        if (j >= 0 && j < LEVELS.length) pool = pool.concat(data[LEVELS[j]] || []);
      });
    }
    if (pack) {
      var all = [];
      LEVELS.forEach(function (l) {
        all = all.concat(data[l] || []);
      });
      pool = all.filter(function (p) {
        return p.pack === pack;
      });
    }
    var rand = rng(hash(seedText));
    var shuffled = shuffle(pool, rand);
    var picked = [];
    var usedPacks = {};
    shuffled.forEach(function (p) {
      if (picked.length < n && !usedPacks[p.pack]) {
        picked.push(p);
        usedPacks[p.pack] = true;
      }
    });
    shuffled.forEach(function (p) {
      if (picked.length < n && picked.indexOf(p) < 0) picked.push(p);
    });
    return shuffle(picked, rand);
  }

  function findPrompt(data, id) {
    for (var i = 0; i < LEVELS.length; i += 1) {
      var list = data[LEVELS[i]] || [];
      for (var j = 0; j < list.length; j += 1) if (list[j].id === id) return list[j];
    }
    return null;
  }

  function zoneOf(depth) {
    var z = 0;
    for (var i = 0; i < ZONES.length; i += 1) if (depth >= ZONES[i]) z = i;
    return z;
  }
  function mix(a, b, f) {
    var pa = parseInt(a.slice(1), 16);
    var pb = parseInt(b.slice(1), 16);
    var r = Math.round(((pa >> 16) & 255) * (1 - f) + ((pb >> 16) & 255) * f);
    var g = Math.round(((pa >> 8) & 255) * (1 - f) + ((pb >> 8) & 255) * f);
    var bl = Math.round((pa & 255) * (1 - f) + (pb & 255) * f);
    return "rgb(" + r + "," + g + "," + bl + ")";
  }
  function waterAt(depth) {
    for (var i = 0; i < WATER.length - 1; i += 1) {
      var a = WATER[i];
      var b = WATER[i + 1];
      if (depth <= b[0]) {
        var f = (depth - a[0]) / (b[0] - a[0]);
        return [mix(a[1], b[1], f), mix(a[2], b[2], f)];
      }
    }
    return [WATER[WATER.length - 1][1], WATER[WATER.length - 1][2]];
  }
  function metres(n, lang) {
    return Math.round(n).toLocaleString(lang === "fr" ? "fr-FR" : "en-GB") + " m";
  }

  /* ---------------------------------------------------------------- state */
  function blankState() {
    return { days: {}, streak: 0, best: 0, lastDone: "", count: 0, total: 0, awarded: {}, found: [0, 0, 0, 0, 0, 0], deepestZone: 0 };
  }

  /* ================================================================ mount */
  function mount(panel, ctx) {
    var lang = function () {
      return ctx.lang() === "en" ? "en" : "fr";
    };
    var T = function (k, vars) {
      var v = (S[lang()] || S.fr)[k];
      return typeof v === "string" ? fmt(v, vars) : v;
    };
    var data = null;
    var root = el("div", "dv");
    panel.appendChild(root);

    /* The ocean stays behind every screen. */
    var ocean = el("div", "dv-ocean");
    ocean.innerHTML =
      '<span class="dv-rays"></span><span class="dv-bubbles"></span><span class="dv-snow"></span><span class="dv-life"></span>' +
      '<span class="dv-gauge"><span class="dv-gauge__fill"></span><span class="dv-gauge__mark"></span></span>';
    var bubbles = ocean.querySelector(".dv-bubbles");
    for (var b = 0; b < 14; b += 1) {
      var bb = el("i");
      bb.style.left = Math.round(Math.random() * 100) + "%";
      bb.style.animationDelay = (Math.random() * 8).toFixed(2) + "s";
      bb.style.animationDuration = (6 + Math.random() * 6).toFixed(2) + "s";
      var sz = 4 + Math.random() * 10;
      bb.style.width = bb.style.height = sz.toFixed(1) + "px";
      bubbles.appendChild(bb);
    }
    var snow = ocean.querySelector(".dv-snow");
    for (var s2 = 0; s2 < 26; s2 += 1) {
      var sn = el("i");
      sn.style.left = Math.round(Math.random() * 100) + "%";
      sn.style.animationDelay = (Math.random() * 10).toFixed(2) + "s";
      sn.style.animationDuration = (9 + Math.random() * 8).toFixed(2) + "s";
      snow.appendChild(sn);
    }
    var life = ocean.querySelector(".dv-life");
    [
      ["fish", "dv-c dv-c--fish1", 0],
      ["fish", "dv-c dv-c--fish2", 0],
      ["fish", "dv-c dv-c--fish3", 0],
      ["jelly", "dv-c dv-c--jelly1", 1],
      ["jelly", "dv-c dv-c--jelly2", 1],
      ["abyss", "dv-c dv-c--angler", 3],
    ].forEach(function (c) {
      var x = el("span", c[1]);
      x.innerHTML = ART[c[0]];
      x.setAttribute("data-zone", c[2]);
      life.appendChild(x);
    });
    for (var g = 0; g < 12; g += 1) {
      var glow = el("i", "dv-glow");
      glow.style.left = Math.round(Math.random() * 100) + "%";
      glow.style.top = Math.round(20 + Math.random() * 70) + "%";
      glow.style.animationDelay = (Math.random() * 4).toFixed(2) + "s";
      life.appendChild(glow);
    }
    var sub = el("span", "dv-sub");
    sub.innerHTML = ART.sub;
    ocean.appendChild(sub);
    root.appendChild(ocean);
    var screen = el("div", "dv-screen");
    root.appendChild(screen);

    var currentDepth = 0;
    var depthAnim = null;
    var lastZone = 0;
    function zoneBanner(z) {
      var old = root.querySelector(".dv-zone");
      if (old) old.remove();
      var b = el("div", "dv-zone dv-zone--" + z);
      b.appendChild(el("strong", null, T("zoneIn", { z: T("zones")[z] })));
      b.appendChild(el("span", "dv-zone__depth", T("zoneDepth")[z]));
      b.appendChild(el("span", "dv-zone__fact", T("zoneFacts")[z]));
      root.appendChild(b);
      sfx("zone");
      setTimeout(function () {
        b.classList.add("is-leaving");
      }, 3200);
      setTimeout(function () {
        b.remove();
      }, 3700);
    }
    function paintWater(d) {
      var w = waterAt(d);
      ocean.style.background = "linear-gradient(180deg," + w[0] + " 0%," + w[1] + " 100%)";
      var z = zoneOf(d);
      if (z > lastZone && root.classList.contains("is-playing") && !root.classList.contains("is-party")) zoneBanner(z);
      lastZone = z;
      root.setAttribute("data-zone", String(z));
      var frac = Math.min(1, d / 7000);
      ocean.querySelector(".dv-gauge__fill").style.height = (frac * 100).toFixed(1) + "%";
      ocean.querySelector(".dv-gauge__mark").style.top = (frac * 100).toFixed(1) + "%";
      sub.style.top = (12 + frac * 58).toFixed(1) + "%";
      root.classList.toggle("is-dark", d >= 1000);
    }
    /** Animate the depth from where it is to `to` metres; onTick(m) for counters. */
    function sinkTo(to, onTick) {
      if (depthAnim) cancelAnimationFrame(depthAnim);
      var from = currentDepth;
      if (reduced() || from === to) {
        currentDepth = to;
        paintWater(to);
        if (onTick) onTick(to);
        return;
      }
      var start = null;
      var dur = Math.min(1800, 500 + Math.abs(to - from) * 1.2);
      sub.classList.add("is-diving");
      function step(ts) {
        if (start === null) start = ts;
        var f = Math.min(1, (ts - start) / dur);
        var e = 1 - Math.pow(1 - f, 3);
        currentDepth = from + (to - from) * e;
        paintWater(currentDepth);
        if (onTick) onTick(currentDepth);
        if (f < 1) depthAnim = requestAnimationFrame(step);
        else {
          depthAnim = null;
          sub.classList.remove("is-diving");
        }
      }
      depthAnim = requestAnimationFrame(step);
    }
    paintWater(0);

    /* ---------------------------------------------------------------- state */
    function load() {
      var st = null;
      try {
        st = ctx.load();
      } catch (e) {}
      if (!st || typeof st !== "object") st = blankState();
      var b0 = blankState();
      Object.keys(b0).forEach(function (k) {
        if (st[k] == null) st[k] = b0[k];
      });
      return st;
    }
    function save(st) {
      try {
        ctx.save(st);
      } catch (e) {}
    }

    /* Timer shared by the dive and the party. */
    var timer = { raf: null, end: 0, onEnd: null, ring: null, label: null, total: SECONDS };
    function stopTimer() {
      if (timer.raf) cancelAnimationFrame(timer.raf);
      timer.raf = null;
    }
    function startTimer(seconds, ringEl, labelEl, onEnd, remaining) {
      stopTimer();
      timer.total = seconds;
      timer.end = Date.now() + (remaining != null ? remaining : seconds) * 1000;
      timer.onEnd = onEnd;
      var circle = ringEl.querySelector(".dv-ring__fg");
      var C = 2 * Math.PI * 26;
      circle.style.strokeDasharray = C.toFixed(1);
      var lastSec = null;
      function tick() {
        var left = Math.max(0, timer.end - Date.now());
        var secs = Math.ceil(left / 1000);
        if (secs !== lastSec) {
          if (lastSec !== null && secs <= 5 && secs > 0) sfx("tick");
          lastSec = secs;
        }
        labelEl.textContent = String(secs);
        circle.style.strokeDashoffset = (C * (1 - left / (seconds * 1000))).toFixed(1);
        ringEl.classList.toggle("is-urgent", left <= 5000);
        if (left <= 0) {
          timer.raf = null;
          if (timer.onEnd) timer.onEnd();
          return;
        }
        timer.raf = requestAnimationFrame(tick);
      }
      timer.raf = requestAnimationFrame(tick);
    }
    function ring() {
      var r = el("div", "dv-ring");
      r.innerHTML =
        '<svg viewBox="0 0 60 60" aria-hidden="true"><circle class="dv-ring__bg" cx="30" cy="30" r="26"/><circle class="dv-ring__fg" cx="30" cy="30" r="26"/></svg><b class="dv-ring__num"></b>';
      return r;
    }

    function topBar(title, onBack) {
      var bar = el("div", "dv-top");
      if (onBack) {
        var back = el("button", "dv-back", T("back"));
        back.type = "button";
        back.addEventListener("click", onBack);
        bar.appendChild(back);
      }
      bar.appendChild(el("h3", "dv-top__title", title));
      return bar;
    }

    function tierBadge(tier, small) {
      var t = TIERS[tier];
      var b = el("span", "dv-tier dv-tier--" + tier + (small ? " is-small" : ""));
      b.style.setProperty("--tier", t.color);
      var art = el("span", "dv-tier__art");
      art.innerHTML = ART[TIER_ART[tier]];
      b.appendChild(art);
      b.appendChild(el("span", "dv-tier__name", t[lang()]));
      return b;
    }

    /* ================================================================ LOBBY */
    function countdown() {
      var now = new Date();
      var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      var ms = next - now;
      var h = Math.floor(ms / 3600000);
      var m = Math.floor((ms % 3600000) / 60000);
      return h + " h " + pad(m);
    }

    var lobbyTimer = null;
    function lobby() {
      stopTimer();
      clearInterval(lobbyTimer);
      screen.innerHTML = "";
      root.className = "dv is-lobby";
      sinkTo(0);
      var st = load();
      var today = dateKey();
      var day = st.days[today];

      var head = el("div", "dv-hero");
      head.appendChild(el("h3", "dv-hero__title", T("title")));
      head.appendChild(el("p", "dv-hero__tag", T("tagline")));
      var snd = el("button", "dv-sound" + (soundOn() ? " is-on" : ""));
      snd.type = "button";
      snd.setAttribute("aria-pressed", soundOn() ? "true" : "false");
      snd.textContent = T("sound") + (soundOn() ? " : on" : " : off");
      snd.addEventListener("click", function () {
        setSound(!soundOn());
        snd.classList.toggle("is-on", soundOn());
        snd.setAttribute("aria-pressed", soundOn() ? "true" : "false");
        snd.textContent = T("sound") + (soundOn() ? " : on" : " : off");
        sfx("bubble");
      });
      head.appendChild(snd);
      screen.appendChild(head);

      var card = el("div", "dv-daily");
      card.appendChild(el("p", "dv-daily__date", new Date().toLocaleDateString(lang() === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long" })));
      card.appendChild(el("h4", "dv-daily__title", T("daily")));
      if (day && day.done) {
        card.classList.add("is-done");
        var res = el("div", "dv-daily__result");
        res.appendChild(el("span", "dv-daily__depth", metres(day.score * 10, lang())));
        res.appendChild(el("span", "dv-daily__pts", day.score + " " + T("points")));
        card.appendChild(res);
        var strip = el("div", "dv-strip");
        (day.answers || []).forEach(function (a) {
          var c = el("span", "dv-strip__cell" + (a.tier == null ? " is-miss" : ""));
          if (a.tier != null) c.style.background = TIERS[a.tier].color;
          strip.appendChild(c);
        });
        card.appendChild(strip);
        var cd = el("p", "dv-daily__next", T("nextIn", { t: countdown() }));
        card.appendChild(cd);
        lobbyTimer = setInterval(function () {
          if (!document.body.contains(cd)) return clearInterval(lobbyTimer);
          cd.textContent = T("nextIn", { t: countdown() });
          if (dateKey() !== today) {
            clearInterval(lobbyTimer);
            lobby();
          }
        }, 30000);
        var see = el("button", "dv-btn dv-btn--ghost", T("seeAnswers"));
        see.type = "button";
        see.addEventListener("click", function () {
          results({ mode: "daily", day: day, prompts: day.prompts, replay: true });
        });
        card.appendChild(see);
      } else {
        card.appendChild(el("p", "dv-daily__sub", T("dailySub")));
        var go = el("button", "dv-btn dv-btn--big", day && ((day.answers && day.answers.length) || day.cur) ? T("resume", { n: String(((day.answers && day.answers.length) || 0) + 1) }) : T("dive"));
        go.type = "button";
        go.addEventListener("click", function () {
          sfx("bubble");
          startDaily();
        });
        card.appendChild(go);
      }
      screen.appendChild(card);

      var stats = el("div", "dv-stats");
      var avg = st.count ? Math.round(st.total / st.count) : 0;
      [
        [T("streak"), st.streak + " " + (st.streak === 1 ? T("day") : T("days")), "streak"],
        [T("best"), metres(st.best * 10, lang()), "best"],
        [T("dives"), String(st.count), "count"],
        [T("avg"), metres(avg * 10, lang()), "avg"],
      ].forEach(function (x) {
        var c = el("div", "dv-stat dv-stat--" + x[2]);
        c.appendChild(el("b", null, x[1]));
        c.appendChild(el("span", null, x[0]));
        stats.appendChild(c);
      });
      screen.appendChild(stats);

      // The creatures found so far.
      var log = el("div", "dv-log");
      log.appendChild(el("h4", "dv-log__title", T("collection")));
      log.appendChild(el("p", "dv-log__sub", T("collectionSub")));
      var shelf = el("div", "dv-log__shelf");
      TIERS.forEach(function (t, k) {
        var n = (st.found && st.found[k]) || 0;
        var c = el("div", "dv-log__item" + (n ? " is-found" : ""));
        c.style.setProperty("--tier", t.color);
        var art = el("span", "dv-log__art");
        art.innerHTML = ART[TIER_ART[k]];
        c.appendChild(art);
        c.appendChild(el("span", "dv-log__name", t[lang()]));
        c.appendChild(el("b", "dv-log__n", "× " + n));
        shelf.appendChild(c);
      });
      log.appendChild(shelf);
      screen.appendChild(log);

      var modes = el("div", "dv-modes");
      [
        ["practice", T("practice"), T("practiceSub"), practiceMenu],
        ["archive", T("archive"), T("archiveSub"), archiveMenu],
        ["party", T("party"), T("partySub"), partySetup],
        ["rules", T("rules"), T("rulesSub"), rules],
      ].forEach(function (m) {
        var btn = el("button", "dv-mode dv-mode--" + m[0]);
        btn.type = "button";
        var icon = el("span", "dv-mode__icon");
        icon.innerHTML = m[0] === "party" ? ART.puffer : m[0] === "rules" ? ART.pearl : m[0] === "archive" ? ART.shoal : ART.sardine;
        btn.appendChild(icon);
        var txt = el("span", "dv-mode__txt");
        txt.appendChild(el("strong", null, m[1]));
        txt.appendChild(el("span", null, m[2]));
        btn.appendChild(txt);
        btn.addEventListener("click", m[3]);
        modes.appendChild(btn);
      });
      screen.appendChild(modes);
    }

    /* ================================================================ DIVE */
    function startDaily() {
      var st = load();
      var today = dateKey();
      var day = st.days[today];
      if (!day) {
        var prompts = pickPrompts(data, ctx.level, today + "|" + ctx.course + "|" + ctx.level, PER_DIVE);
        day = { level: ctx.level, prompts: prompts.map(function (p) { return p.id; }), answers: [], done: false, score: 0 };
        st.days[today] = day;
        // Keep the last 60 days only.
        Object.keys(st.days)
          .sort()
          .slice(0, -60)
          .forEach(function (k) {
            delete st.days[k];
          });
        save(st);
      }
      play({
        mode: "daily",
        prompts: day.prompts.map(function (id) { return findPrompt(data, id); }).filter(Boolean),
        answers: day.answers.slice(),
        // The clock keeps running if you leave in the middle of a prompt.
        startedAt: function (id) {
          var s0 = load();
          var d0 = s0.days[today];
          if (!d0) return Date.now();
          if (!d0.cur || d0.cur.id !== id) {
            d0.cur = { id: id, at: Date.now() };
            save(s0);
          }
          return d0.cur.at;
        },
        onAnswer: function (answers) {
          var s2 = load();
          var d2 = s2.days[today];
          if (!d2) return;
          d2.answers = answers;
          d2.score = answers.reduce(function (a, x) { return a + (x.pts || 0); }, 0);
          save(s2);
        },
        onDone: function (answers) {
          var s3 = load();
          var d3 = s3.days[today];
          var score = answers.reduce(function (a, x) { return a + (x.pts || 0); }, 0);
          var info = { newBest: false, award: 0, awarded: false };
          if (d3 && !d3.done) {
            d3.done = true;
            d3.score = score;
            d3.answers = answers;
            s3.streak = s3.lastDone === addDays(today, -1) ? s3.streak + 1 : 1;
            s3.lastDone = today;
            s3.count += 1;
            s3.total += score;
            if (!Array.isArray(s3.found)) s3.found = [0, 0, 0, 0, 0, 0];
            answers.forEach(function (a) {
              if (a.tier != null) s3.found[a.tier] = (s3.found[a.tier] || 0) + 1;
            });
            s3.deepestZone = Math.max(s3.deepestZone || 0, zoneOf(score * 10));
            delete d3.cur;
            if (score > s3.best) {
              s3.best = score;
              info.newBest = true;
            }
            if (!s3.awarded[today]) {
              var n = Math.round(score / 10);
              if (n > 0 && ctx.award(n)) {
                s3.awarded[today] = n;
                info.award = n;
              }
            } else info.awarded = true;
            save(s3);
          }
          results({ mode: "daily", day: d3, prompts: d3 ? d3.prompts : [], info: info });
        },
      });
    }

    /**
     * Play a dive. opts: { mode, prompts: [prompt objects], answers: [] (to resume), onAnswer, onDone, title }
     */
    function play(opts) {
      clearInterval(lobbyTimer);
      var answers = opts.answers || [];
      var i = answers.length;
      var score = answers.reduce(function (a, x) { return a + (x.pts || 0); }, 0);
      root.className = "dv is-playing";
      sinkTo(score * 10);

      function next() {
        stopTimer();
        if (i >= opts.prompts.length) {
          opts.onDone(answers);
          return;
        }
        var p = opts.prompts[i];
        indexOf(p);
        screen.innerHTML = "";
        var hud = el("div", "dv-hud");
        var quit = el("button", "dv-back", T("back"));
        quit.type = "button";
        quit.addEventListener("click", function () {
          stopTimer();
          lobby();
        });
        hud.appendChild(quit);
        var dots = el("div", "dv-dots");
        opts.prompts.forEach(function (_, k) {
          var d = el("span", "dv-dot" + (k < i ? " is-done" : k === i ? " is-now" : ""));
          if (k < i && answers[k] && answers[k].tier != null) d.style.background = TIERS[answers[k].tier].color;
          dots.appendChild(d);
        });
        hud.appendChild(dots);
        var depthLab = el("span", "dv-hud__depth", metres(score * 10, lang()));
        hud.appendChild(depthLab);
        screen.appendChild(hud);

        var card = el("div", "dv-card");
        var top = el("div", "dv-card__top");
        top.appendChild(el("p", "dv-card__num", T("question", { n: String(i + 1) })));
        var r = ring();
        top.appendChild(r);
        card.appendChild(top);
        card.appendChild(el("h4", "dv-card__q", p.q[lang()] || p.q.en));
        var form = el("form", "dv-form");
        var input = el("input", "dv-input");
        input.type = "text";
        input.autocomplete = "off";
        input.autocapitalize = "off";
        input.spellcheck = false;
        input.setAttribute("enterkeyhint", "go");
        input.placeholder = ctx.course === "fr" ? T("typeHereFr") : T("typeHere");
        input.setAttribute("aria-label", p.q[lang()] || p.q.en);
        var go = el("button", "dv-btn", T("go"));
        go.type = "submit";
        form.appendChild(input);
        form.appendChild(go);
        card.appendChild(form);
        var msg = el("p", "dv-msg");
        msg.setAttribute("aria-live", "polite");
        card.appendChild(msg);
        var skip = el("button", "dv-link", T("skip"));
        skip.type = "button";
        card.appendChild(skip);
        screen.appendChild(card);
        setTimeout(function () {
          try {
            input.focus({ preventScroll: true });
          } catch (e) {}
        }, 60);

        var settled = false;
        function settle(result, how) {
          if (settled) return;
          settled = true;
          stopTimer();
          input.disabled = true;
          go.disabled = true;
          skip.remove();
          var entry = { id: p.id, input: result ? input.value.trim() : "", w: result ? result.w : null, tier: result ? result.tier : null, pts: result ? TIERS[result.tier].pts : 0 };
          if (how === "time") entry.timeout = true;
          answers.push(entry);
          score += entry.pts;
          if (opts.onAnswer) opts.onAnswer(answers);
          reveal(card, p, entry, how, result && result.corrected);
          sinkTo(score * 10, function (m) {
            depthLab.textContent = metres(m, lang());
          });
          var dot = dots.children[i];
          if (dot) {
            dot.classList.remove("is-now");
            dot.classList.add("is-done");
            if (entry.tier != null) dot.style.background = TIERS[entry.tier].color;
          }
          i += 1;
          var nx = el("button", "dv-btn dv-btn--big dv-next", i >= opts.prompts.length ? T("finish") : T("next"));
          nx.type = "button";
          nx.addEventListener("click", next);
          card.appendChild(nx);
          setTimeout(function () {
            try {
              nx.focus({ preventScroll: true });
            } catch (e) {}
          }, 80);
        }

        form.addEventListener("submit", function (e) {
          e.preventDefault();
          if (settled) return;
          var res = check(p, input.value, ctx.course);
          if (res.ok) {
            sfx(res.tier >= 3 ? "rare" : "good");
            settle(res, "answer");
          } else {
            sfx("bad");
            msg.textContent = res.empty ? T("tooShort") : T("notInList");
            msg.className = "dv-msg is-bad";
            card.classList.remove("is-shake");
            void card.offsetWidth;
            card.classList.add("is-shake");
            vibrate([10, 30, 10]);
            input.select();
          }
        });
        skip.addEventListener("click", function () {
          settle(null, "skip");
        });
        var remaining = SECONDS;
        if (opts.startedAt) {
          remaining = SECONDS - (Date.now() - opts.startedAt(p.id)) / 1000;
          if (remaining <= 0) {
            settle(null, "time");
            return;
          }
        }
        startTimer(SECONDS, r, r.querySelector(".dv-ring__num"), function () {
          settle(null, "time");
        }, remaining);
      }
      next();
    }

    /** After an answer: the creature, the tier, the points and what others said. */
    function reveal(card, p, entry, how, corrected) {
      var box = el("div", "dv-reveal" + (entry.tier != null ? " is-tier-" + entry.tier : " is-miss"));
      if (entry.tier != null) {
        var t = TIERS[entry.tier];
        box.style.setProperty("--tier", t.color);
        var art = el("div", "dv-reveal__art");
        art.innerHTML = ART[TIER_ART[entry.tier]];
        box.appendChild(art);
        var info = el("div", "dv-reveal__info");
        info.appendChild(el("p", "dv-reveal__word", entry.w));
        info.appendChild(el("p", "dv-reveal__tier", t[lang()]));
        info.appendChild(el("p", "dv-reveal__desc", T("tierDesc")[entry.tier]));
        if (corrected) info.appendChild(el("p", "dv-reveal__note", T("corrected", { w: entry.w })));
        box.appendChild(info);
        var pts = el("span", "dv-reveal__pts", "+" + t.pts);
        box.appendChild(pts);
        vibrate(entry.tier >= 4 ? [15, 40, 15, 40, 30] : 12);
        if (entry.tier === 5) burst(card, 26, "#f6c343");
        else if (entry.tier >= 3) burst(card, 14, t.color);
      } else {
        box.appendChild(el("p", "dv-reveal__miss", how === "time" ? T("timeUp") : T("skipped")));
      }
      card.appendChild(box);

      // What others said: a few of the most common and a couple of rare ones.
      var common = p.t[0].slice(0, 4);
      var rare = shuffle(p.t[5].concat(p.t[4])).slice(0, 3);
      var ex = el("div", "dv-examples");
      [[T("common"), common, "is-common"], [T("rareFinds"), rare, "is-rare"]].forEach(function (g) {
        if (!g[1].length) return;
        var row = el("div", "dv-examples__row");
        row.appendChild(el("span", "dv-examples__lab", g[0]));
        g[1].forEach(function (w) {
          row.appendChild(el("span", "dv-chip " + g[2], w));
        });
        ex.appendChild(row);
      });
      card.appendChild(ex);
    }

    function burst(host, n, colour) {
      if (reduced()) return;
      var b = el("span", "dv-burst");
      for (var k = 0; k < n; k += 1) {
        var d = el("i");
        var a = (k / n) * Math.PI * 2;
        var dist = 60 + Math.random() * 70;
        d.style.setProperty("--dx", (Math.cos(a) * dist).toFixed(0) + "px");
        d.style.setProperty("--dy", (Math.sin(a) * dist).toFixed(0) + "px");
        d.style.background = k % 3 ? colour : "#ffffff";
        b.appendChild(d);
      }
      host.appendChild(b);
      setTimeout(function () {
        b.remove();
      }, 1100);
    }

    /* ================================================================ RESULTS */
    function shareText(day, prompts) {
      var lines = [];
      var dt = new Date();
      lines.push("🌊 Andronicus · " + T("title") + " · " + (day && day.date ? day.date : dateKey(dt).split("-").reverse().slice(0, 2).join("/")));
      lines.push(
        (day.answers || [])
          .map(function (a) {
            return a.tier != null ? TIERS[a.tier].emoji : "❌";
          })
          .join(" ")
      );
      lines.push("⬇ " + metres(day.score * 10, lang()) + " · " + day.score + " " + T("points"));
      return lines.join("\n");
    }

    function results(o) {
      stopTimer();
      screen.innerHTML = "";
      root.className = "dv is-result";
      var day = o.day || { answers: [], score: 0 };
      var answers = day.answers || [];
      var score = answers.reduce(function (a, x) { return a + (x.pts || 0); }, 0);
      day.score = score;
      sinkTo(score * 10);
      var title = o.mode === "practice" ? T("practiceResult") : o.mode === "archive" ? T("archiveResult") : T("daily");
      screen.appendChild(topBar(title, lobby));

      var big = el("div", "dv-final");
      var depthNum = el("p", "dv-final__depth", metres(0, lang()));
      big.appendChild(depthNum);
      big.appendChild(el("p", "dv-final__zone", T("reached", { z: T("zones")[zoneOf(score * 10)] })));
      big.appendChild(el("p", "dv-final__score", score + " / 700 " + T("points")));
      if (o.info && o.info.newBest) big.appendChild(el("p", "dv-final__badge", T("newBest")));
      if (o.mode === "daily" && !o.replay) {
        var note = o.info && o.info.award ? T("leaderboard", { n: String(o.info.award) }) : ctx.signedIn() ? (o.info && o.info.awarded ? T("alreadyAwarded") : "") : T("guestPoints");
        if (note) big.appendChild(el("p", "dv-final__award" + (o.info && o.info.award ? " is-win" : ""), note));
      }
      screen.appendChild(big);
      // Count the metres up.
      var startTs = null;
      var target = score * 10;
      function count(ts) {
        if (startTs === null) startTs = ts;
        var f = Math.min(1, (ts - startTs) / 1400);
        depthNum.textContent = metres(target * (1 - Math.pow(1 - f, 3)), lang());
        if (f < 1 && !reduced()) requestAnimationFrame(count);
        else depthNum.textContent = metres(target, lang());
      }
      requestAnimationFrame(count);
      if (score >= 500) burst(big, 30, "#f6c343");

      var list = el("ol", "dv-list");
      (o.prompts || []).forEach(function (id, k) {
        var p = typeof id === "string" ? findPrompt(data, id) : id;
        var a = answers[k] || {};
        var li = el("li", "dv-row");
        li.appendChild(el("span", "dv-row__q", p ? p.q[lang()] || p.q.en : ""));
        var ans = el("span", "dv-row__a");
        if (a.tier != null) {
          ans.appendChild(el("b", null, a.w));
          ans.appendChild(tierBadge(a.tier, true));
        } else ans.appendChild(el("em", null, a.timeout ? T("timeUp") : T("skipped")));
        li.appendChild(ans);
        li.appendChild(el("span", "dv-row__pts", "+" + (a.pts || 0)));
        list.appendChild(li);
      });
      screen.appendChild(list);

      var actions = el("div", "dv-actions");
      if (o.mode === "daily") {
        var share = el("button", "dv-btn", T("shareBtn"));
        share.type = "button";
        var shared = el("p", "dv-msg");
        share.addEventListener("click", function () {
          var txt = shareText(day, o.prompts);
          var done = function () {
            shared.textContent = T("copied");
            shared.className = "dv-msg is-good";
          };
          try {
            navigator.clipboard.writeText(txt).then(done, function () {
              shared.textContent = T("copyFail");
            });
          } catch (e) {
            shared.textContent = T("copyFail");
          }
        });
        actions.appendChild(share);
        actions.appendChild(shared);
      }
      var again = el("button", "dv-btn dv-btn--ghost", o.mode === "practice" ? T("startPractice") : T("back"));
      again.type = "button";
      again.addEventListener("click", o.mode === "practice" ? practiceMenu : lobby);
      actions.appendChild(again);
      screen.appendChild(actions);
    }

    /* ================================================================ PRACTICE */
    var lastPack = "";
    function practiceMenu() {
      stopTimer();
      clearInterval(lobbyTimer);
      screen.innerHTML = "";
      root.className = "dv is-menu";
      sinkTo(0);
      screen.appendChild(topBar(T("practice"), lobby));
      screen.appendChild(el("p", "dv-sub", T("chooseTheme")));
      var grid = el("div", "dv-packs");
      var packs = {};
      LEVELS.forEach(function (l) {
        (data[l] || []).forEach(function (p) {
          packs[p.pack] = (packs[p.pack] || 0) + 1;
        });
      });
      [""].concat(Object.keys(packs)).forEach(function (pk) {
        var b = el("button", "dv-pack" + (pk === lastPack ? " is-on" : ""));
        b.type = "button";
        b.appendChild(el("strong", null, pk ? T("packs")[pk] || pk : T("allThemes")));
        b.appendChild(el("span", null, pk ? packs[pk] + " ×" : ""));
        b.addEventListener("click", function () {
          lastPack = pk;
          var prompts = pickPrompts(data, ctx.level, "practice|" + Date.now() + "|" + Math.random(), PER_DIVE, pk || null);
          play({
            mode: "practice",
            prompts: prompts,
            answers: [],
            onDone: function (answers) {
              results({ mode: "practice", day: { answers: answers }, prompts: prompts });
            },
          });
        });
        grid.appendChild(b);
      });
      screen.appendChild(grid);
    }

    /* ================================================================ ARCHIVE */
    function archiveMenu() {
      stopTimer();
      clearInterval(lobbyTimer);
      screen.innerHTML = "";
      root.className = "dv is-menu";
      sinkTo(0);
      screen.appendChild(topBar(T("archive"), lobby));
      var st = load();
      var list = el("div", "dv-archive");
      var today = dateKey();
      for (var k = 1; k <= 14; k += 1) {
        (function (dk) {
          var day = st.days[dk];
          var row = el("div", "dv-arch");
          var p = dk.split("-");
          var d = new Date(+p[0], +p[1] - 1, +p[2]);
          row.appendChild(el("span", "dv-arch__date", d.toLocaleDateString(lang() === "fr" ? "fr-FR" : "en-GB", { weekday: "short", day: "numeric", month: "short" })));
          row.appendChild(el("span", "dv-arch__res" + (day && day.done ? " is-played" : ""), day && day.done ? metres(day.score * 10, lang()) : T("notPlayed")));
          var btn = el("button", "dv-btn dv-btn--ghost dv-btn--small", T("replay"));
          btn.type = "button";
          btn.addEventListener("click", function () {
            var lvl = day && day.level ? day.level : ctx.level;
            var prompts = day && day.prompts ? day.prompts.map(function (id) { return findPrompt(data, id); }).filter(Boolean) : pickPrompts(data, lvl, dk + "|" + ctx.course + "|" + lvl, PER_DIVE);
            play({
              mode: "archive",
              prompts: prompts,
              answers: [],
              onDone: function (answers) {
                results({ mode: "archive", day: { answers: answers }, prompts: prompts });
              },
            });
          });
          row.appendChild(btn);
          list.appendChild(row);
        })(addDays(today, -k));
      }
      screen.appendChild(list);
    }

    /* ================================================================ RULES */
    function rules() {
      stopTimer();
      clearInterval(lobbyTimer);
      screen.innerHTML = "";
      root.className = "dv is-menu";
      screen.appendChild(topBar(T("rules"), lobby));
      var box = el("div", "dv-rules");
      var ol = el("ol", "dv-rules__list");
      T("rulesText").forEach(function (line) {
        ol.appendChild(el("li", null, line));
      });
      box.appendChild(ol);
      box.appendChild(el("h4", "dv-rules__h", T("tiers")));
      var tl = el("div", "dv-tierlist");
      TIERS.forEach(function (t, k) {
        var row = el("div", "dv-tierrow");
        row.appendChild(tierBadge(k));
        row.appendChild(el("span", "dv-tierrow__desc", T("tierDesc")[k]));
        row.appendChild(el("b", "dv-tierrow__pts", t.pts + " pts · " + t.pts * 10 + " m"));
        tl.appendChild(row);
      });
      box.appendChild(tl);
      screen.appendChild(box);
    }

    /* ================================================================ PARTY */
    var partyNames = [];
    function partySetup() {
      stopTimer();
      clearInterval(lobbyTimer);
      screen.innerHTML = "";
      root.className = "dv is-menu";
      sinkTo(150);
      screen.appendChild(topBar(T("party"), lobby));
      screen.appendChild(el("p", "dv-sub", T("partySub")));
      if (!partyNames.length) partyNames = [T("player", { n: "1" }), T("player", { n: "2" })];
      var list = el("div", "dv-players");
      function draw() {
        list.innerHTML = "";
        partyNames.forEach(function (name, k) {
          var row = el("div", "dv-player");
          var ic = el("span", "dv-player__icon");
          ic.innerHTML = ART.puffer;
          row.appendChild(ic);
          var inp = el("input", "dv-input");
          inp.type = "text";
          inp.value = name;
          inp.maxLength = 20;
          inp.setAttribute("aria-label", T("player", { n: String(k + 1) }));
          inp.addEventListener("input", function () {
            partyNames[k] = inp.value;
          });
          row.appendChild(inp);
          if (partyNames.length > 2) {
            var rm = el("button", "dv-link", T("remove"));
            rm.type = "button";
            rm.addEventListener("click", function () {
              partyNames.splice(k, 1);
              draw();
            });
            row.appendChild(rm);
          }
          list.appendChild(row);
        });
        addBtn.hidden = partyNames.length >= 6;
      }
      var addBtn = el("button", "dv-btn dv-btn--ghost", T("addPlayer"));
      addBtn.type = "button";
      addBtn.addEventListener("click", function () {
        partyNames.push(T("player", { n: String(partyNames.length + 1) }));
        draw();
      });
      screen.appendChild(el("p", "dv-label", T("partyPlayers")));
      screen.appendChild(list);
      screen.appendChild(addBtn);
      draw();
      var start = el("button", "dv-btn dv-btn--big", T("startParty"));
      start.type = "button";
      start.addEventListener("click", function () {
        var names = partyNames
          .map(function (n, k) {
            return n.trim() || T("player", { n: String(k + 1) });
          });
        partyPlay(names);
      });
      screen.appendChild(start);
    }

    function partyPlay(names) {
      var players = names.map(function (n) {
        return { name: n, lives: PARTY_LIVES, out: false };
      });
      var turn = 0;
      var pool = shuffle(pickPrompts(data, ctx.level, "party|" + Date.now(), 60));
      var cat = null;
      var used = {};
      root.className = "dv is-playing is-party";
      sinkTo(300);

      function alive() {
        return players.filter(function (p) {
          return !p.out;
        });
      }
      function newCategory() {
        cat = pool.length ? pool.shift() : pickPrompts(data, ctx.level, "party2|" + Date.now(), 1)[0];
        indexOf(cat);
        used = {};
      }
      function nextAlive(from) {
        for (var k = 1; k <= players.length; k += 1) {
          var j = (from + k) % players.length;
          if (!players[j].out) return j;
        }
        return from;
      }
      newCategory();

      function handOver(flash) {
        stopTimer();
        screen.innerHTML = "";
        var card = el("div", "dv-card dv-card--pass");
        if (flash) card.appendChild(el("p", "dv-flash", flash));
        var ic = el("div", "dv-pass__art");
        ic.innerHTML = ART.puffer;
        card.appendChild(ic);
        card.appendChild(el("h4", "dv-card__q", T("passTo", { p: players[turn].name })));
        var ok = el("button", "dv-btn dv-btn--big", T("ready"));
        ok.type = "button";
        ok.addEventListener("click", function () {
          sfx("bubble");
          draw();
        });
        card.appendChild(ok);
        screen.appendChild(card);
        setTimeout(function () {
          try {
            ok.focus({ preventScroll: true });
          } catch (e) {}
        }, 60);
      }

      function draw(flash) {
        stopTimer();
        screen.innerHTML = "";
        var hud = el("div", "dv-hud");
        var quit = el("button", "dv-back", T("back"));
        quit.type = "button";
        quit.addEventListener("click", function () {
          stopTimer();
          partySetup();
        });
        hud.appendChild(quit);
        screen.appendChild(hud);

        var board = el("div", "dv-board");
        players.forEach(function (pl, k) {
          var c = el("div", "dv-board__p" + (k === turn ? " is-turn" : "") + (pl.out ? " is-out" : ""));
          c.appendChild(el("b", null, pl.name));
          var lives = el("span", "dv-lives");
          for (var l = 0; l < PARTY_LIVES; l += 1) {
            var f = el("span", "dv-life" + (l < pl.lives ? "" : " is-gone"));
            f.innerHTML = ART.puffer;
            lives.appendChild(f);
          }
          c.appendChild(lives);
          board.appendChild(c);
        });
        screen.appendChild(board);

        var card = el("div", "dv-card dv-card--party");
        if (flash) {
          var fl = el("p", "dv-flash", flash);
          card.appendChild(fl);
        }
        var top = el("div", "dv-card__top");
        top.appendChild(el("p", "dv-card__num", T("partyCategory")));
        var r = ring();
        top.appendChild(r);
        card.appendChild(top);
        card.appendChild(el("h4", "dv-card__q", cat.q[lang()] || cat.q.en));
        card.appendChild(el("p", "dv-turn", T("partyTurn", { p: players[turn].name })));
        var form = el("form", "dv-form");
        var input = el("input", "dv-input");
        input.type = "text";
        input.autocomplete = "off";
        input.autocapitalize = "off";
        input.spellcheck = false;
        input.placeholder = ctx.course === "fr" ? T("typeHereFr") : T("typeHere");
        var go = el("button", "dv-btn", T("go"));
        go.type = "submit";
        form.appendChild(input);
        form.appendChild(go);
        card.appendChild(form);
        var msg = el("p", "dv-msg");
        msg.setAttribute("aria-live", "polite");
        card.appendChild(msg);
        var give = el("button", "dv-link", T("giveUp"));
        give.type = "button";
        card.appendChild(give);
        var usedWords = Object.keys(used).map(function (k) {
          return used[k];
        });
        if (usedWords.length) {
          var u = el("div", "dv-examples__row");
          u.appendChild(el("span", "dv-examples__lab", T("partyUsed")));
          usedWords.forEach(function (w) {
            u.appendChild(el("span", "dv-chip", w));
          });
          card.appendChild(u);
        }
        screen.appendChild(card);
        setTimeout(function () {
          try {
            input.focus({ preventScroll: true });
          } catch (e) {}
        }, 60);

        var over = false;
        function fail() {
          if (over) return;
          over = true;
          stopTimer();
          var pl = players[turn];
          pl.lives -= 1;
          vibrate([20, 60, 20]);
          var text = T("partyPop", { p: pl.name });
          if (pl.lives <= 0) {
            pl.out = true;
            text = T("partyOut", { p: pl.name });
          }
          sfx("pop");
          var pop = el("div", "dv-pop");
          pop.innerHTML = ART.puffer;
          card.appendChild(pop);
          setTimeout(function () {
            if (alive().length <= 1) return partyEnd();
            newCategory();
            turn = nextAlive(turn);
            handOver(text + " " + T("partyNewCat"));
          }, reduced() ? 200 : 1100);
        }
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          if (over) return;
          var res = check(cat, input.value, ctx.course);
          if (!res.ok) {
            msg.textContent = res.empty ? T("tooShort") : T("notInList");
            msg.className = "dv-msg is-bad";
            card.classList.remove("is-shake");
            void card.offsetWidth;
            card.classList.add("is-shake");
            return;
          }
          var k = key(res.w);
          if (used[k]) {
            msg.textContent = T("partyAlready");
            msg.className = "dv-msg is-bad";
            card.classList.remove("is-shake");
            void card.offsetWidth;
            card.classList.add("is-shake");
            return;
          }
          over = true;
          stopTimer();
          used[k] = res.w;
          vibrate(10);
          sfx("good");
          burst(card, 10, TIERS[res.tier].color);
          setTimeout(function () {
            turn = nextAlive(turn);
            handOver();
          }, reduced() ? 100 : 450);
        });
        give.addEventListener("click", fail);
        startTimer(PARTY_SECONDS, r, r.querySelector(".dv-ring__num"), fail);
      }

      function partyEnd() {
        stopTimer();
        screen.innerHTML = "";
        var w = alive()[0] || players[0];
        var box = el("div", "dv-final dv-final--party");
        var art = el("div", "dv-final__art");
        art.innerHTML = ART.million;
        box.appendChild(art);
        box.appendChild(el("p", "dv-final__depth", T("partyWin", { p: w.name })));
        screen.appendChild(box);
        burst(box, 30, "#f6c343");
        var again = el("button", "dv-btn dv-btn--big", T("partyAgain"));
        again.type = "button";
        again.addEventListener("click", function () {
          partyPlay(names);
        });
        var back = el("button", "dv-btn dv-btn--ghost", T("back"));
        back.type = "button";
        back.addEventListener("click", lobby);
        var actions = el("div", "dv-actions");
        actions.appendChild(again);
        actions.appendChild(back);
        screen.appendChild(actions);
      }

      handOver();
    }

    /* ================================================================ start */
    screen.appendChild(el("p", "dv-loading", T("loading")));
    loadData(ctx.course, function (d) {
      data = d || {};
      lobby();
    });

    return {
      render: function () {
        // Re-draw the lobby in the new language, but never interrupt a dive in progress.
        if (!data) return;
        if (root.classList.contains("is-lobby") || root.classList.contains("is-menu")) lobby();
      },
      stop: stopTimer,
      _check: check,
      _pick: pickPrompts,
    };
  }

  window.AndDive = { mount: mount, check: check, pick: pickPrompts, key: key, TIERS: TIERS };
})();
