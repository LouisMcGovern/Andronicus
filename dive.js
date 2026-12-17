/* Emporté par le vent / Blown Away — a daily rare-answer word game (replaces the Progress section).
 *
 * Every day: 7 prompts (the same for everyone on the same course and level), 25 seconds each.
 * Any valid answer counts, but the RARER the answer, the more points it scores:
 *   Light breeze 10 · Bluster 15 · Strong gust 30 · Gale 60 · Storm 85 · One in a million 100.
 * Each point blows the player's character 10 m further (a perfect flight = 7,000 m), across
 * a landscape: village, fields, forest, mountains and finally the open sea.
 * Also: free practice by theme, the archive of past flights, and a pass-the-phone balloon party.
 *
 * window.AndDive.mount(panel, ctx)
 *   ctx = { course: "en" | "fr", level: base level, lang(): "fr" | "en",
 *           load(): state | null, save(state), award(n) -> bool (false for guests), signedIn(),
 *           avatar(): saved character object or null }
 * Answer data: dive-data-<course>.js (loaded on first use), built by build_dive.py.
 */
(function () {
  "use strict";

  var PER_DIVE = 7;
  var SECONDS = 35;
  var PARTY_SECONDS = 15;
  var PARTY_LIVES = 3;
  var LEVELS = ["beginner", "intermediate", "advanced"];

  /* ---------------------------------------------------------------- text */
  var S = {
    fr: {
      title: "Emporté par le vent",
      tagline: "Trouve la réponse que personne d'autre ne donnera. Plus elle est rare, plus le vent t'emporte loin.",
      daily: "Vol du jour",
      dailySub: "7 questions · 25 secondes chacune · les mêmes pour tout le monde",
      dive: "S'envoler",
      resume: "Reprendre le vol ({n}/7)",
      doneToday: "Vol du jour terminé",
      nextIn: "Prochain vol dans {t}",
      seeAnswers: "Voir mes réponses",
      streak: "Série", best: "Record", dives: "Vols", avg: "Moyenne",
      days: "jours", day: "jour",
      practice: "Entraînement libre", practiceSub: "Choisis un thème, vole autant que tu veux (sans points).",
      archive: "Archives", archiveSub: "Rejoue les vols des jours passés (sans points).",
      party: "Fête des ballons", partySub: "2 à 6 joueurs sur un même téléphone. Ne laisse pas éclater tes ballons !",
      rules: "Comment jouer", rulesSub: "Les règles et les forces du vent.",
      back: "← Retour",
      question: "Question {n} / 7",
      typeHere: "Ta réponse en anglais…",
      typeHereFr: "Ta réponse en français…",
      go: "Valider",
      skip: "Passer",
      notInList: "Pas dans notre liste. Essaie autre chose !",
      tooShort: "Écris un mot.",
      corrected: "On a compris « {w} ».",
      didYouMean: "Tu voulais dire « {w} » ?",
      yesThat: "Oui, c'est ça",
      timeUp: "Temps écoulé !",
      skipped: "Question passée.",
      next: "Question suivante →",
      finish: "Voir mon résultat →",
      common: "Les plus courantes",
      rareFinds: "Pépites rares",
      yourAnswer: "Ta réponse",
      points: "points",
      depth: "Distance",
      score: "Score",
      reached: "Le vent t'a emporté jusqu'à {z}.",
      shareBtn: "Copier mon résultat",
      copied: "Copié ! Colle-le où tu veux.",
      copyFail: "Impossible de copier ici.",
      leaderboard: "+{n} points au classement",
      guestPoints: "Connecte-toi pour gagner des points au classement.",
      alreadyAwarded: "Points déjà gagnés aujourd'hui.",
      newBest: "Nouveau record !",
      chooseTheme: "Choisis un thème",
      allThemes: "Tous les thèmes",
      startPractice: "S'envoler",
      practiceResult: "Vol d'entraînement terminé",
      archiveResult: "Vol des archives terminé",
      noArchive: "Pas encore de vols passés.",
      played: "joué", notPlayed: "pas joué",
      replay: "Rejouer",
      partyPlayers: "Joueurs",
      addPlayer: "+ Ajouter un joueur",
      player: "Joueur {n}",
      startParty: "Lancer la fête",
      partyTurn: "À toi, {p} !",
      partyCategory: "Catégorie",
      partyUsed: "Déjà dit",
      partyAlready: "Déjà dit ! Trouve autre chose.",
      partyPop: "Pop ! {p} perd un ballon.",
      partyOut: "{p} est éliminé·e !",
      partyWin: "{p} gagne la fête !",
      partyAgain: "Rejouer",
      partyNewCat: "Nouvelle catégorie !",
      giveUp: "J'abandonne",
      remove: "Retirer",
      tiers: "Les forces du vent",
      rulesText: [
        "Chaque jour, 7 questions ouvertes : « Nomme un fruit », « Un mot qui finit par -TION »…",
        "Tu as 25 secondes par question. Si ta réponse n'est pas dans notre liste, tu peux réessayer tant que le temps n'est pas écoulé.",
        "Toutes les bonnes réponses comptent, mais les réponses rares soufflent beaucoup plus fort que les évidentes.",
        "Chaque point te pousse 10 mètres plus loin. Un vol parfait = 700 points = 7 000 m.",
        "Le vol du jour te rapporte des points au classement (ton score ÷ 10). L'entraînement et les archives sont pour le plaisir.",
      ],
      zones: ["le village", "les champs", "la forêt", "les montagnes", "la mer"],
      level: { beginner: "Débutant", intermediate: "Intermédiaire", advanced: "Avancé" },
      packs: { food: "Nourriture", animals: "Animaux", home: "Maison", people: "Les gens", world: "Le monde", words: "Mots & orthographe", grammar: "Grammaire", school: "École" },
      loading: "Le vent se lève…",
      zoneIn: "Tu survoles {z} !",
      zoneDepth: ["0 – 200 m", "200 – 1 000 m", "1 000 – 4 000 m", "4 000 – 6 000 m", "6 000 m et plus"],
      zoneFacts: [
        "Les éoliennes du village transforment le vent en électricité.",
        "Le vent transporte les graines et le pollen d'un champ à l'autre.",
        "Les arbres freinent le vent : une forêt peut le ralentir de moitié.",
        "En montagne, le vent souffle plus fort : il n'y a rien pour l'arrêter.",
        "Tu as traversé tout le pays ! Presque personne ne vole aussi loin.",
      ],
      collection: "Mon carnet de vol",
      collectionSub: "Les vents que tu as attrapés pendant tes vols du jour.",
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
      start: "Départ",
    },
    en: {
      title: "Blown Away",
      tagline: "Find the answer nobody else will give. The rarer it is, the further the wind carries you.",
      daily: "Today's flight",
      dailySub: "7 prompts · 25 seconds each · the same for everyone",
      dive: "Take off",
      resume: "Resume the flight ({n}/7)",
      doneToday: "Today's flight is done",
      nextIn: "Next flight in {t}",
      seeAnswers: "See my answers",
      streak: "Streak", best: "Best", dives: "Flights", avg: "Average",
      days: "days", day: "day",
      practice: "Free practice", practiceSub: "Pick a theme and fly as much as you like (no points).",
      archive: "Archive", archiveSub: "Replay the flights of past days (no points).",
      party: "Balloon party", partySub: "2 to 6 players on one phone. Don't let your balloons pop!",
      rules: "How to play", rulesSub: "The rules and the wind strengths.",
      back: "← Back",
      question: "Prompt {n} / 7",
      typeHere: "Your answer in English…",
      typeHereFr: "Your answer in French…",
      go: "Submit",
      skip: "Skip",
      notInList: "Not on our list. Try something else!",
      tooShort: "Type a word.",
      corrected: "We read « {w} ».",
      didYouMean: "Did you mean « {w} »?",
      yesThat: "Yes, that's it",
      timeUp: "Time's up!",
      skipped: "Prompt skipped.",
      next: "Next prompt →",
      finish: "See my result →",
      common: "Most common",
      rareFinds: "Rare finds",
      yourAnswer: "Your answer",
      points: "points",
      depth: "Distance",
      score: "Score",
      reached: "The wind carried you as far as {z}.",
      shareBtn: "Copy my result",
      copied: "Copied! Paste it anywhere.",
      copyFail: "Copying isn't possible here.",
      leaderboard: "+{n} leaderboard points",
      guestPoints: "Sign in to earn leaderboard points.",
      alreadyAwarded: "Points already earned today.",
      newBest: "New record!",
      chooseTheme: "Choose a theme",
      allThemes: "All themes",
      startPractice: "Take off",
      practiceResult: "Practice flight complete",
      archiveResult: "Archive flight complete",
      noArchive: "No past flights yet.",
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
      partyPop: "Pop! {p} loses a balloon.",
      partyOut: "{p} is out!",
      partyWin: "{p} wins the party!",
      partyAgain: "Play again",
      partyNewCat: "New category!",
      giveUp: "I give up",
      remove: "Remove",
      tiers: "The wind strengths",
      rulesText: [
        "Every day, 7 open prompts: « Name a fruit », « A word ending in -TION »…",
        "You have 25 seconds per prompt. If your answer isn't on our list, you can try again until time runs out.",
        "Every correct answer counts, but rare answers blow far harder than obvious ones.",
        "Each point blows you 10 metres further. A perfect flight = 700 points = 7,000 m.",
        "Today's flight earns leaderboard points (your score ÷ 10). Practice and the archive are just for fun.",
      ],
      zones: ["the village", "the fields", "the forest", "the mountains", "the open sea"],
      level: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
      packs: { food: "Food", animals: "Animals", home: "Home", people: "People", world: "The world", words: "Words & spelling", grammar: "Grammar", school: "School" },
      loading: "The wind is picking up…",
      zoneIn: "You're flying over {z}!",
      zoneDepth: ["0 – 200 m", "200 – 1,000 m", "1,000 – 4,000 m", "4,000 – 6,000 m", "6,000 m and beyond"],
      zoneFacts: [
        "The village wind turbines turn the wind into electricity.",
        "The wind carries seeds and pollen from one field to the next.",
        "Trees slow the wind down: a forest can cut its speed in half.",
        "Up in the mountains the wind blows harder: nothing stands in its way.",
        "You've crossed the whole country! Hardly anyone flies this far.",
      ],
      collection: "My flight log",
      collectionSub: "The winds you've caught in your daily flights.",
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
      start: "Start",
    },
  };

  var TIERS = [
    { pts: 10, fr: "Petite brise", en: "Light breeze", emoji: "🍃", color: "#a8e6b4" },
    { pts: 15, fr: "Esbroufe", en: "Bluster", emoji: "💨", color: "#ff9d4d" },
    { pts: 30, fr: "Bonne rafale", en: "Strong gust", emoji: "🌬️", color: "#4fd1c5" },
    { pts: 60, fr: "Coup de vent", en: "Gale", emoji: "🎐", color: "#ff7a7a" },
    { pts: 85, fr: "Tempête", en: "Storm", emoji: "⛈️", color: "#b39dff" },
    { pts: 100, fr: "Un sur un million", en: "One in a million", emoji: "🌈", color: "#ff8fd0" },
  ];

  /* Landscape zones (by distance) and the colour of the sky as the day goes on. */
  var ZONES = [0, 200, 1000, 4000, 6000];
  var SKY = [
    [0, "#6ec0f0", "#d9f1ff"],
    [1000, "#58b2ec", "#cdeeff"],
    [4000, "#6aa0e2", "#f2dcef"],
    [6000, "#7891dc", "#ffd8e4"],
    [7000, "#7484d2", "#ffcfdf"],
  ];
  /* Pixels of landscape per metre flown. */
  var PX_PER_M = 0.8;

  /* ---------------------------------------------------------------- art */
  var ART = {
    brolly:
      '<svg viewBox="0 0 80 62" aria-hidden="true"><path d="M4 30 C4 12 22 2 40 2 C58 2 76 12 76 30 C70 25 64 25 58 30 C52 25 46 25 40 30 C34 25 28 25 22 30 C16 25 10 25 4 30 Z" fill="#ff5a6e"/>' +
      '<path d="M40 2 C31 10 25 20 22 30 C28 25 34 25 40 30 Z" fill="#fff"/><path d="M40 2 C49 10 55 20 58 30 C52 25 46 25 40 30 Z" fill="#fff"/>' +
      '<path d="M40 1 V-3" stroke="#33425a" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M40 30 V58 C40 62 34 62 34 58" stroke="#33425a" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',
    breeze:
      '<svg viewBox="0 0 100 60" aria-hidden="true"><g fill="none" stroke="#e6f6ff" stroke-width="3.5" stroke-linecap="round"><path d="M4 20 H40"/><path d="M14 33 H36"/><path d="M6 46 H32"/></g>' +
      '<path d="M48 48 C48 26 66 13 92 11 C90 37 72 50 48 48 Z" fill="#7ccf8f"/><path d="M50 47 C61 38 72 29 85 18" stroke="#3f8f56" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    bluster:
      '<svg viewBox="0 0 100 60" aria-hidden="true"><path d="M18 48 C5 48 5 30 18 30 C18 15 37 10 43 21 C49 8 71 10 71 28 C84 28 85 48 72 48 Z" fill="#fff"/>' +
      '<circle cx="33" cy="31" r="2.8" fill="#2a3a55"/><circle cx="49" cy="31" r="2.8" fill="#2a3a55"/><circle cx="28" cy="38" r="4" fill="#ffc2cc"/><circle cx="55" cy="38" r="4" fill="#ffc2cc"/>' +
      '<ellipse cx="65" cy="38" rx="4.2" ry="3.6" fill="#2a3a55"/><g stroke="#ff9d4d" stroke-width="3" stroke-linecap="round"><path class="dv-puff" d="M78 33 H96"/><path class="dv-puff" d="M78 42 H92"/></g></svg>',
    gust:
      '<svg viewBox="0 0 100 60" aria-hidden="true"><g fill="none" stroke="#4fd1c5" stroke-width="4.5" stroke-linecap="round"><path d="M4 16 H62 C76 16 80 3 68 3 C60 3 60 11 66 11"/>' +
      '<path d="M12 31 H80 C94 31 98 46 86 46 C78 46 78 38 84 38"/><path d="M4 47 H46 C56 47 58 57 50 57"/></g></svg>',
    gale:
      '<svg viewBox="0 0 100 60" aria-hidden="true"><path d="M12 4 V58" stroke="#5a6b80" stroke-width="3.2" stroke-linecap="round"/>' +
      '<polygon points="14,8 34,9.8 34,26.2 14,28" fill="#ff5a5a"/><polygon points="34,9.8 54,11.5 54,24.5 34,26.2" fill="#fff"/>' +
      '<polygon points="54,11.5 74,13.3 74,22.7 54,24.5" fill="#ff5a5a"/><polygon points="74,13.3 94,15 94,21 74,22.7" fill="#fff"/>' +
      '<g fill="none" stroke="#e6f6ff" stroke-width="3" stroke-linecap="round"><path d="M24 40 H70"/><path d="M34 51 H88"/></g></svg>',
    storm:
      '<svg viewBox="0 0 100 64" aria-hidden="true"><path d="M18 38 C5 38 5 21 18 21 C18 8 36 4 42 14 C48 2 72 4 72 21 C86 21 87 38 74 38 Z" fill="#6f7d9e"/>' +
      '<path d="M26 22 C30 16 38 16 40 20" stroke="#8d9abb" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<path class="dv-bolt" d="M48 34 L39 50 H47 L41 63 L58 44 H50 L56 34 Z" fill="#fff36b"/>' +
      '<g stroke="#bcd7ff" stroke-width="2.5" stroke-linecap="round"><path d="M22 44 L18 54"/><path d="M30 44 L26 54"/><path d="M66 44 L62 54"/><path d="M74 44 L70 54"/></g></svg>',
    million:
      '<svg viewBox="0 0 110 72" aria-hidden="true"><path d="M70 48 C60 58 46 50 34 60 C26 66 14 62 4 68" stroke="#fff" stroke-width="1.8" fill="none"/>' +
      '<g><path d="M44 54 l5 -4 l1 6 z" fill="#ff6b8b"/><path d="M26 62 l5 -4 l1 6 z" fill="#4fd1c5"/><path d="M10 66 l5 -4 l1 6 z" fill="#7b8cff"/></g>' +
      '<polygon points="70,2 48,24 70,24" fill="#ff6b8b"/><polygon points="70,2 92,24 70,24" fill="#ffa94d"/>' +
      '<polygon points="48,24 70,48 70,24" fill="#4fd1c5"/><polygon points="92,24 70,48 70,24" fill="#7b8cff"/>' +
      '<path d="M70 2 V48 M48 24 H92" stroke="#fff" stroke-width="1.6"/><polygon class="dv-shine" points="70,2 92,24 70,48 48,24" fill="none" stroke="#fff" stroke-width="2"/></svg>',
    balloon:
      '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 3 C16 3 10 15 10 23 C10 35 22 43 30 45 C38 43 50 35 50 23 C50 15 44 3 30 3 Z" fill="#ff5a7a"/>' +
      '<path d="M27 45 L33 45 L30 49 Z" fill="#e0405f"/><path d="M30 49 C26 53 34 55 30 60" stroke="#5a6b80" stroke-width="1.6" fill="none"/>' +
      '<ellipse cx="22" cy="16" rx="4" ry="7" fill="#fff" opacity=".5" transform="rotate(-25 22 16)"/></svg>',
    house:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 21 L20 6 L37 21 Z" fill="#e8706a"/><rect x="8" y="20" width="24" height="20" fill="#fff8f2"/>' +
      '<rect x="17" y="27" width="7" height="13" fill="#6f84a6"/><rect x="10.5" y="24" width="5" height="5" fill="#9ed2f0"/><rect x="27" y="10" width="4" height="7" fill="#c9545a"/></svg>',
    turbine:
      '<svg viewBox="0 0 40 80" aria-hidden="true"><path d="M18.6 22 L17.4 80 H22.6 L21.4 22 Z" fill="#f4f8fb"/>' +
      '<g class="dv-blades"><path d="M19 20 L20 2 L21.4 20 Z" fill="#fff"/><path d="M19 20 L20 2 L21.4 20 Z" fill="#fff" transform="rotate(120 20 20)"/><path d="M19 20 L20 2 L21.4 20 Z" fill="#fff" transform="rotate(240 20 20)"/></g>' +
      '<circle cx="20" cy="20" r="2.4" fill="#c8d4e0"/></svg>',
    tree:
      '<svg viewBox="0 0 30 46" aria-hidden="true"><rect x="13" y="30" width="4" height="16" fill="#5d7268"/><circle cx="15" cy="18" r="13" fill="#56b37a"/><circle cx="10" cy="14" r="5" fill="#6cc48e"/></svg>',
    pine:
      '<svg viewBox="0 0 30 56" aria-hidden="true"><rect x="13" y="42" width="4" height="14" fill="#5d7268"/><path d="M15 2 L27 22 H21 L29 36 H21 L28 46 H2 L9 36 H1 L9 22 H3 Z" fill="#2f8a5c"/></svg>',
    fence:
      '<svg viewBox="0 0 60 20" aria-hidden="true"><g fill="#fdfdfd"><rect x="2" y="2" width="4" height="18"/><rect x="20" y="2" width="4" height="18"/><rect x="38" y="2" width="4" height="18"/><rect x="56" y="2" width="4" height="18"/><rect x="0" y="6" width="60" height="3"/><rect x="0" y="13" width="60" height="3"/></g></svg>',
    mountain:
      '<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M0 90 L62 10 L86 40 L104 20 L160 90 Z" fill="#8aa1c4"/><path d="M62 10 L84 90 H40 Z" fill="#7b93b8" opacity=".6"/>' +
      '<path d="M62 10 L50 26 L58 23 L64 30 L72 21 Z" fill="#fff"/><path d="M104 20 L96 30 L102 29 L107 33 L112 28 Z" fill="#fff"/></svg>',
    lighthouse:
      '<svg viewBox="0 0 26 66" aria-hidden="true"><path d="M7 66 L9 18 H17 L19 66 Z" fill="#fff"/><path d="M8.4 30 H17.6 L17.9 38 H8.1 Z M7.7 46 H18.3 L18.6 54 H7.4 Z" fill="#ff5a5a"/>' +
      '<rect x="8" y="10" width="10" height="8" fill="#fff36b"/><path d="M6 10 L13 3 L20 10 Z" fill="#ff5a5a"/><rect x="5" y="17" width="16" height="2" fill="#33425a"/></svg>',
    boat:
      '<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 2 V26" stroke="#33425a" stroke-width="1.6"/><path d="M21 4 L36 24 H21 Z" fill="#fff"/><path d="M19 8 L8 24 H19 Z" fill="#ff8a8a"/><path d="M3 27 H37 L31 35 H9 Z" fill="#33425a"/></svg>',
    flag:
      '<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M5 2 V40" stroke="#33425a" stroke-width="2.5" stroke-linecap="round"/><path class="dv-flagcloth" d="M6 3 C14 0 18 8 28 4 V18 C18 22 14 14 6 17 Z" fill="#ff5a6e"/></svg>',
    leaf:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21 C3 11 9 4 21 3 C20 15 13 21 3 21 Z" fill="currentColor"/><path d="M4 20 C9 15 13 11 18 6" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.2" stroke-linecap="round"/></svg>',
    bird:
      '<svg viewBox="0 0 30 14" aria-hidden="true"><path d="M1 3 C6 1 10 4 15 10 C20 4 24 1 29 3" stroke="#3b4a66" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
    cloud:
      '<svg viewBox="0 0 100 50" aria-hidden="true"><path d="M18 46 C4 46 4 28 18 28 C18 12 40 8 46 20 C52 6 76 8 76 26 C92 26 94 46 78 46 Z" fill="#fff"/></svg>',
  };
  var TIER_ART = ["breeze", "bluster", "gust", "gale", "storm", "million"];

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
  /**
   * Show « Did you mean X? » under the input, with a button to accept X.
   * res.suggest is the answer it would count as; onYes(suggest) when the player accepts.
   */
  function showSuggestion(msg, question, yesText, suggest, onYes) {
    msg.innerHTML = "";
    msg.className = "dv-msg is-suggest";
    msg.appendChild(document.createTextNode(question + " "));
    var yes = el("button", "dv-suggest", yesText);
    yes.type = "button";
    yes.addEventListener("click", function () {
      onYes(suggest);
    });
    msg.appendChild(yes);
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
  /** Tiny synthesised sounds: "bubble", "good", "rare", "bad", "tick", "pop", "zone", "whoosh" (len = seconds). */
  function sfx(kind, len) {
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
      if (kind === "whoosh") {
        // Filtered noise that rises and falls like a gust of wind.
        var d = Math.max(0.5, Math.min(3.5, len || 1));
        var buf = audio.createBuffer(1, Math.floor(audio.sampleRate * d), audio.sampleRate);
        var ch = buf.getChannelData(0);
        for (var n = 0; n < ch.length; n += 1) ch[n] = Math.random() * 2 - 1;
        var src = audio.createBufferSource();
        src.buffer = buf;
        var bp = audio.createBiquadFilter();
        bp.type = "bandpass";
        bp.Q.value = 0.9;
        bp.frequency.setValueAtTime(300, t0);
        bp.frequency.exponentialRampToValueAtTime(1400, t0 + d * 0.3);
        bp.frequency.exponentialRampToValueAtTime(350, t0 + d);
        var wg = audio.createGain();
        wg.gain.setValueAtTime(0.0001, t0);
        wg.gain.exponentialRampToValueAtTime(0.22, t0 + d * 0.25);
        wg.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        src.connect(bp);
        bp.connect(wg);
        wg.connect(audio.destination);
        src.start(t0);
        src.stop(t0 + d + 0.05);
        return;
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
        // "a shower", "the flu", "le bus": also reachable without the little word in front.
        var bare = key(String(w).replace(/^(a|an|the|your|my|le|la|les|l'|un|une|des|du) /i, "").replace(/^l'/i, ""));
        if (bare && bare.length > 2 && !(bare in idx)) idx[bare] = { w: w, tier: tier };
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
    // Close spellings are not accepted on their own: the player is asked « Did you mean … ? ».
    // Allowed mistakes grow with length (1 for 3+ letters, 2 for 6+, 3 for 10+). On a tie, the more
    // common answer is suggested (only one answer can be suggested).
    var cands = [];
    tries.forEach(function (x) {
      (exact ? [x] : variants(x)).forEach(function (v) {
        var kv = key(v);
        if (kv && cands.indexOf(kv) < 0) cands.push(kv);
      });
    });
    var kt = key(t);
    var maxD = kt.length >= 10 ? 3 : kt.length >= 6 ? 2 : kt.length >= 3 ? 1 : 0;
    if (exact) maxD = Math.min(maxD, 1);
    var best = null;
    var bestScore = Infinity;
    if (maxD) {
      p._keys.forEach(function (k) {
        if (k.length < 3) return;
        var d = maxD + 1;
        cands.forEach(function (c) {
          if (Math.abs(k.length - c.length) <= maxD) d = Math.min(d, lev(c, k, maxD));
        });
        if (d > maxD) return;
        // Prefer fewer mistakes, then the same first letter, then the more common answer.
        var score = d * 100 + (k.charAt(0) === kt.charAt(0) ? 0 : 50) + idx[k].tier;
        if (score < bestScore) {
          bestScore = score;
          best = k;
        }
      });
    }
    // Words in the wrong order ("brush toilet") or one extra word ("a big toothbrush", "electric kettle").
    if (!best && !exact) {
      var words = t.split(" ").filter(Boolean);
      if (words.length > 1) {
        var sorted = words.slice().sort().join(" ");
        p._keys.forEach(function (k) {
          if (best) return;
          var w = idx[k].w.toLowerCase();
          if (w.split(" ").length === words.length && w.split(" ").slice().sort().join(" ") === sorted) best = k;
        });
        if (!best) {
          var found = null;
          for (var a = 0; a < words.length && !found; a += 1) {
            for (var b = words.length; b > a && !found; b -= 1) {
              if (b - a === words.length) continue;
              var part = words.slice(a, b).join(" ");
              variants(part).forEach(function (v) {
                var kp = key(v);
                if (!found && kp.length >= 3 && idx[kp]) found = kp;
              });
            }
          }
          if (found) best = found;
        }
      }
    }
    if (best) return { ok: false, suggest: { ok: true, w: idx[best].w, tier: idx[best].tier, corrected: false } };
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

  /**
   * The daily prompts: everyone on the same course and level gets the same 7, and the level's
   * whole list is worked through (in a shuffled order) before any
   * prompt comes back.
   */
  function pickDaily(data, level, dayKeyStr, course, n) {
    var pool = (data[level] || []).slice();
    var li = LEVELS.indexOf(level);
    for (var step = 1; pool.length < n * 5 && step < 2; step += 1) {
      [li - step, li + step].forEach(function (j) {
        if (j >= 0 && j < LEVELS.length) pool = pool.concat(data[LEVELS[j]] || []);
      });
    }
    pool.sort(function (a, b) {
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
    var len = pool.length;
    if (!len) return [];
    var p = dayKeyStr.split("-").map(Number);
    var dayNum = Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000);
    // One fixed shuffled order per course and level, walked through 7 a day: a prompt only comes back
    // once all the others have been asked (66 prompts = about 9 days apart).
    var deck = shuffle(pool, rng(hash("daily|" + course + "|" + level)));
    var picked = [];
    for (var k = 0; picked.length < Math.min(n, len); k += 1) {
      var q = deck[(((dayNum * n + k) % len) + len) % len];
      if (picked.indexOf(q) < 0) picked.push(q);
    }
    return picked;
  }

  /**
   * Free practice: the next prompts of a shuffled order kept on this device (per course, level
   * and theme), so practice works through every prompt before any comes back.
   */
  function pickPractice(data, level, course, n, pack) {
    var pool = (data[level] || []).slice();
    var li = LEVELS.indexOf(level);
    if (pack) {
      pool = [];
      LEVELS.forEach(function (l) {
        pool = pool.concat((data[l] || []).filter(function (p) {
          return p.pack === pack;
        }));
      });
    } else if (pool.length < n * 5) {
      [li - 1, li + 1].forEach(function (j) {
        if (j >= 0 && j < LEVELS.length) pool = pool.concat(data[LEVELS[j]] || []);
      });
    }
    pool.sort(function (a, b) {
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
    var len = pool.length;
    if (!len) return [];
    var key = "practice|" + course + "|" + level + "|" + (pack || "all");
    var store = {};
    try {
      store = JSON.parse(localStorage.getItem("andronicus_dive_rotation") || "{}") || {};
    } catch (e) {}
    var r = store[key];
    if (!r || r.n !== len || !r.order || r.order.length !== len) r = { n: len, order: shuffle(seqTo(len)), pos: 0 };
    var out = [];
    while (out.length < Math.min(n, len)) {
      if (r.pos >= len) {
        var used = out.slice();
        var fresh = shuffle(seqTo(len));
        r.order = fresh.filter(function (i) { return used.indexOf(i) < 0; }).concat(used);
        r.pos = 0;
      }
      var i = r.order[r.pos];
      r.pos += 1;
      if (out.indexOf(i) < 0) out.push(i);
    }
    store[key] = r;
    try {
      localStorage.setItem("andronicus_dive_rotation", JSON.stringify(store));
    } catch (e) {}
    return out.map(function (i) {
      return pool[i];
    });
  }
  function seqTo(n) {
    var a = [];
    for (var i = 0; i < n; i += 1) a.push(i);
    return a;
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
  function skyAt(depth) {
    for (var i = 0; i < SKY.length - 1; i += 1) {
      var a = SKY[i];
      var b = SKY[i + 1];
      if (depth <= b[0]) {
        var f = (depth - a[0]) / (b[0] - a[0]);
        return [mix(a[1], b[1], f), mix(a[2], b[2], f)];
      }
    }
    return [SKY[SKY.length - 1][1], SKY[SKY.length - 1][2]];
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

    /* The sky stays behind every screen. The flight strip at the top shows the landscape
       your character is blown across: the rarer the answer, the bigger the gust. */
    var sky = el("div", "dv-sky");
    sky.innerHTML = '<span class="dv-clouds"></span>';
    var cloudBox = sky.querySelector(".dv-clouds");
    for (var c0 = 0; c0 < 6; c0 += 1) {
      var cl = el("i", "dv-cloud");
      cl.innerHTML = ART.cloud;
      // Clouds keep to the sides, away from the reading area.
      cl.style.left = (c0 % 2 ? 78 + Math.random() * 14 : -4 + Math.random() * 10).toFixed(1) + "%";
      cl.style.top = (22 + c0 * 12 + Math.random() * 6).toFixed(1) + "%";
      cl.style.width = (54 + Math.random() * 50).toFixed(0) + "px";
      cl.style.animationDelay = (-Math.random() * 12).toFixed(1) + "s";
      cl.style.animationDuration = (9 + Math.random() * 6).toFixed(1) + "s";
      cloudBox.appendChild(cl);
    }
    root.appendChild(sky);

    var flight = el("div", "dv-flight");
    flight.setAttribute("aria-hidden", "true");
    flight.innerHTML =
      '<span class="dv-flight__far"></span><span class="dv-world"></span><span class="dv-streaks"></span>' +
      '<span class="dv-char"><span class="dv-char__brolly"></span><span class="dv-char__face"></span></span>' +
      '<span class="dv-odo"><b class="dv-odo__m">0 m</b><span class="dv-odo__z"></span></span>' +
      '<span class="dv-track"><span class="dv-track__fill"></span><span class="dv-track__mark"></span></span>';
    var far = flight.querySelector(".dv-flight__far");
    var world = flight.querySelector(".dv-world");
    var charEl = flight.querySelector(".dv-char");
    var odoM = flight.querySelector(".dv-odo__m");
    var odoZ = flight.querySelector(".dv-odo__z");
    charEl.querySelector(".dv-char__brolly").innerHTML = ART.brolly;
    function setFace() {
      var face = charEl.querySelector(".dv-char__face");
      var av = null;
      try {
        av = ctx.avatar ? ctx.avatar() : null;
      } catch (e) {}
      face.innerHTML = window.AndAvatar ? window.AndAvatar.svg(av || {}) : '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="#ffb37a"/></svg>';
    }
    setFace();

    // Streaks of wind and leaves, shown while a gust is blowing.
    var streaks = flight.querySelector(".dv-streaks");
    for (var s0 = 0; s0 < 9; s0 += 1) {
      var st0 = el("i", "dv-streak");
      st0.style.top = (6 + Math.random() * 70).toFixed(1) + "%";
      st0.style.width = (40 + Math.random() * 90).toFixed(0) + "px";
      st0.style.animationDelay = (-Math.random() * 0.8).toFixed(2) + "s";
      st0.style.animationDuration = (0.45 + Math.random() * 0.4).toFixed(2) + "s";
      streaks.appendChild(st0);
    }
    var leafCols = ["#6cc48e", "#9bd37a", "#4fa874"];
    for (var l0 = 0; l0 < 6; l0 += 1) {
      var lf = el("i", "dv-flyleaf");
      lf.innerHTML = ART.leaf;
      lf.style.color = leafCols[l0 % 3];
      lf.style.top = (15 + Math.random() * 60).toFixed(1) + "%";
      lf.style.animationDelay = (-Math.random() * 1.2).toFixed(2) + "s";
      lf.style.animationDuration = (0.8 + Math.random() * 0.6).toFixed(2) + "s";
      streaks.appendChild(lf);
    }

    // The landscape: ground colour per zone, then houses, turbines, trees, mountains and the sea.
    [[-900, 200, "#a6dc8f"], [200, 1000, "#b5e08f"], [1000, 4000, "#7cc58a"], [4000, 6000, "#b7c7dc"], [6000, 9000, "#5ab4e6"]].forEach(function (g) {
      var seg = el("i", "dv-ground" + (g[0] >= 6000 ? " is-sea" : ""));
      seg.style.left = (g[0] * PX_PER_M).toFixed(0) + "px";
      seg.style.width = ((g[1] - g[0]) * PX_PER_M + 1).toFixed(0) + "px";
      seg.style.background = g[2];
      world.appendChild(seg);
    });
    function put(art, m, cls) {
      var x = el("span", "dv-thing dv-thing--" + (cls || art));
      x.innerHTML = ART[art];
      x.style.left = (m * PX_PER_M).toFixed(0) + "px";
      world.appendChild(x);
      return x;
    }
    var R = rng(20261216);
    var m0;
    [-520, -440, -370, -290, -220, -150, -80].forEach(function (m, k) {
      put(k % 3 === 1 ? "turbine" : k % 3 === 2 ? "tree" : "house", m);
    });
    put("flag", 0);
    for (m0 = 40; m0 < 200; m0 += 40 + R() * 30) put(R() < 0.55 ? "house" : "turbine", m0);
    for (m0 = 230; m0 < 1000; m0 += 60 + R() * 60) put(R() < 0.4 ? "fence" : R() < 0.75 ? "tree" : "turbine", m0);
    for (m0 = 1030; m0 < 4000; m0 += 30 + R() * 45) put(R() < 0.65 ? "pine" : "tree", m0);
    for (m0 = 4020; m0 < 5900; m0 += 220 + R() * 160) put("mountain", m0);
    for (m0 = 4100; m0 < 5900; m0 += 110 + R() * 120) put("pine", m0, "pine is-small");
    put("lighthouse", 5960);
    for (m0 = 6250; m0 < 8600; m0 += 280 + R() * 220) put("boat", m0);
    for (var km = 1; km <= 7; km += 1) {
      var sign = el("span", "dv-km", km + " km");
      sign.style.left = (km * 1000 * PX_PER_M).toFixed(0) + "px";
      world.appendChild(sign);
    }
    root.appendChild(flight);

    /* While playing: the question and the answer box sit above the sky. */
    var qbar = el("div", "dv-qbar");
    root.insertBefore(qbar, flight);

    /* The prompt is always in the student's own language, the answer in the language they learn:
       English course → prompt in French, answer in English; French course → prompt in English, answer in French. */
    function promptText(p) {
      return (ctx.course === "fr" ? p.q.en : p.q.fr) || p.q.en || p.q.fr;
    }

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
    function paintSky(d, lift, tilt) {
      var w = skyAt(d);
      var grad = "linear-gradient(180deg," + w[0] + " 0%," + w[1] + " 100%)";
      sky.style.background = grad;
      flight.style.background = grad;
      var z = zoneOf(d);
      if (z > lastZone && root.classList.contains("is-playing") && !root.classList.contains("is-party")) zoneBanner(z);
      lastZone = z;
      root.setAttribute("data-zone", String(z));
      var frac = Math.min(1, d / 7000);
      flight.querySelector(".dv-track__fill").style.width = (frac * 100).toFixed(1) + "%";
      flight.querySelector(".dv-track__mark").style.left = (frac * 100).toFixed(1) + "%";
      world.style.transform = "translate3d(" + (-d * PX_PER_M).toFixed(1) + "px,0,0)";
      far.style.backgroundPosition = (-d * PX_PER_M * 0.22).toFixed(1) + "px 100%";
      odoM.textContent = metres(d, lang());
      odoZ.textContent = T("zones")[z];
      charEl.style.transform = "translate(-50%," + (-(lift || 0)).toFixed(1) + "px) rotate(" + (tilt || 0).toFixed(1) + "deg)";
    }
    /** Put the character at `to` metres straight away (no gust). */
    function jumpTo(to) {
      if (depthAnim) cancelAnimationFrame(depthAnim);
      depthAnim = null;
      flight.classList.remove("is-blowing", "is-gale");
      currentDepth = to;
      lastZone = zoneOf(to);
      paintSky(to, 0, 0);
    }
    /**
     * A gust blows the character from where it is to `to` metres. The bigger the jump, the longer,
     * higher and wilder the flight. Going backwards (a new flight) is instant. onTick(m) for counters.
     */
    function flyTo(to, onTick) {
      if (depthAnim) cancelAnimationFrame(depthAnim);
      depthAnim = null;
      var from = currentDepth;
      if (reduced() || to <= from) {
        if (to < from) lastZone = zoneOf(to);
        jumpTo(to);
        if (onTick) onTick(to);
        return;
      }
      var gain = to - from;
      var dur = Math.min(3400, 900 + gain * 2.2);
      var height = 6 + Math.min(1, gain / 1000) * 30;
      var lean = Math.min(26, 8 + gain / 45);
      flight.classList.add("is-blowing");
      flight.classList.toggle("is-gale", gain >= 550);
      sfx("whoosh", dur / 1000);
      var start = null;
      function step(ts) {
        if (start === null) start = ts;
        var f = Math.min(1, (ts - start) / dur);
        // Quick take-off, long glide, soft landing.
        var e = f < 0.35 ? 0.5 * Math.pow(f / 0.35, 2) * 0.7 : 0.35 + 0.65 * (1 - Math.pow(1 - (f - 0.35) / 0.65, 2.2));
        e = Math.min(1, Math.max(0, f < 0.35 ? e : e));
        currentDepth = from + gain * e;
        var arc = Math.sin(Math.PI * f);
        var wobble = Math.sin(ts / 85) * 3 * arc;
        paintSky(currentDepth, arc * height, arc * lean + wobble);
        if (onTick) onTick(currentDepth);
        if (f < 1) depthAnim = requestAnimationFrame(step);
        else {
          depthAnim = null;
          currentDepth = to;
          paintSky(to, 0, 0);
          if (onTick) onTick(to);
          flight.classList.remove("is-blowing", "is-gale");
          charEl.classList.remove("is-landing");
          void charEl.offsetWidth;
          charEl.classList.add("is-landing");
        }
      }
      depthAnim = requestAnimationFrame(step);
    }
    jumpTo(0);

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
      clearFlyWord();
      setFace();
      var st = load();
      var today = dateKey();
      var day = st.days[today];
      // Show where today's gusts left you (or the start line).
      jumpTo(day && day.done ? day.score * 10 : 0);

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
        icon.innerHTML = m[0] === "party" ? ART.balloon : m[0] === "rules" ? ART.million : m[0] === "archive" ? ART.gale : ART.breeze;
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
        var prompts = pickDaily(data, ctx.level, today, ctx.course, PER_DIVE);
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
    /* ---------- the answer drifting down to the character ---------- */
    var flyWord = null;
    function clearFlyWord() {
      if (flyWord) flyWord.remove();
      flyWord = null;
    }
    function dropWord(text, fromEl, done) {
      clearFlyWord();
      if (reduced() || !fromEl || !fromEl.getBoundingClientRect || !Element.prototype.animate) {
        attachWord(text);
        done();
        return;
      }
      var rootBox = root.getBoundingClientRect();
      var a = fromEl.getBoundingClientRect();
      var faceEl = charEl.querySelector(".dv-char__face");
      var b = (faceEl || charEl).getBoundingClientRect();
      var w = el("span", "dv-fly-word", text);
      root.appendChild(w);
      var wh = w.offsetHeight;
      var x0 = a.left - rootBox.left + 14;
      var y0 = a.top - rootBox.top + (a.height - wh) / 2;
      var x1 = b.right - rootBox.left + 4;
      var y1 = b.top - rootBox.top + b.height / 2 - wh / 2;
      var anim = w.animate(
        [
          { transform: "translate(" + x0 + "px," + y0 + "px) rotate(0deg) scale(1)" },
          { transform: "translate(" + (x0 + (x1 - x0) * 0.35 - 18) + "px," + (y0 + (y1 - y0) * 0.4) + "px) rotate(-6deg) scale(0.95)", offset: 0.4 },
          { transform: "translate(" + (x0 + (x1 - x0) * 0.75 + 14) + "px," + (y0 + (y1 - y0) * 0.8) + "px) rotate(5deg) scale(0.9)", offset: 0.8 },
          { transform: "translate(" + x1 + "px," + y1 + "px) rotate(0deg) scale(0.85)" },
        ],
        { duration: 1400, easing: "ease-in-out", fill: "forwards" }
      );
      flyWord = w;
      anim.onfinish = function () {
        if (flyWord !== w) return;
        w.remove();
        attachWord(text);
        done();
      };
    }
    /** The word rides along with the character (beside its face) during the gust. */
    function attachWord(text) {
      clearFlyWord();
      var tag = el("span", "dv-char__word", text);
      charEl.appendChild(tag);
      flyWord = tag;
    }

    function play(opts) {
      clearInterval(lobbyTimer);
      var answers = opts.answers || [];
      var i = answers.length;
      var score = answers.reduce(function (a, x) { return a + (x.pts || 0); }, 0);
      root.className = "dv is-playing";
      flyTo(score * 10);

      function next() {
        stopTimer();
        if (i >= opts.prompts.length) {
          opts.onDone(answers);
          return;
        }
        var p = opts.prompts[i];
        indexOf(p);
        screen.innerHTML = "";
        qbar.innerHTML = "";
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
        qbar.appendChild(hud);

        var ask = el("div", "dv-ask");
        var top = el("div", "dv-card__top");
        top.appendChild(el("p", "dv-card__num", T("question", { n: String(i + 1) })));
        var r = ring();
        top.appendChild(r);
        ask.appendChild(top);
        ask.appendChild(el("h4", "dv-card__q", promptText(p)));
        var form = el("form", "dv-form");
        var input = el("input", "dv-input");
        input.type = "text";
        input.autocomplete = "off";
        input.autocapitalize = "off";
        input.spellcheck = false;
        input.setAttribute("enterkeyhint", "go");
        input.placeholder = ctx.course === "fr" ? T("typeHereFr") : T("typeHere");
        input.setAttribute("aria-label", promptText(p));
        var go = el("button", "dv-btn", T("go"));
        go.type = "submit";
        form.appendChild(input);
        form.appendChild(go);
        ask.appendChild(form);
        var msg = el("p", "dv-msg");
        msg.setAttribute("aria-live", "polite");
        ask.appendChild(msg);
        var skip = el("button", "dv-link", T("skip"));
        skip.type = "button";
        ask.appendChild(skip);
        qbar.appendChild(ask);
        // The result of each answer appears under the sky.
        var card = el("div", "dv-card dv-card--result");
        screen.appendChild(card);
        clearFlyWord();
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
          var target = score * 10;
          function blow() {
            flyTo(target, function (m) {
              depthLab.textContent = metres(m, lang());
            });
          }
          // The answer floats slowly down from the answer box to the character, then the gust takes them both.
          if (result) dropWord(entry.w, input, blow);
          else blow();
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
          } else if (res.suggest) {
            sfx("tick");
            showSuggestion(msg, T("didYouMean", { w: res.suggest.w }), T("yesThat"), res.suggest, function (sg) {
              if (settled) return;
              sfx(sg.tier >= 3 ? "rare" : "good");
              settle(sg, "answer");
            });
          } else {
            sfx("bad");
            msg.textContent = res.empty ? T("tooShort") : T("notInList");
            msg.className = "dv-msg is-bad";
            ask.classList.remove("is-shake");
            void ask.offsetWidth;
            ask.classList.add("is-shake");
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
        if (entry.tier === 5) burst(card, 26, "#ff8fd0");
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
      lines.push("🌬️ Andronicus · " + T("title") + " · " + (day && day.date ? day.date : dateKey(dt).split("-").reverse().slice(0, 2).join("/")));
      lines.push(
        (day.answers || [])
          .map(function (a) {
            return a.tier != null ? TIERS[a.tier].emoji : "❌";
          })
          .join(" ")
      );
      lines.push("➡ " + metres(day.score * 10, lang()) + " · " + day.score + " " + T("points"));
      return lines.join("\n");
    }

    function results(o) {
      stopTimer();
      screen.innerHTML = "";
      root.className = "dv is-result";
      clearFlyWord();
      var day = o.day || { answers: [], score: 0 };
      var answers = day.answers || [];
      var score = answers.reduce(function (a, x) { return a + (x.pts || 0); }, 0);
      day.score = score;
      flyTo(score * 10);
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
      if (score >= 500) burst(big, 30, "#ff8fd0");

      var list = el("ol", "dv-list");
      (o.prompts || []).forEach(function (id, k) {
        var p = typeof id === "string" ? findPrompt(data, id) : id;
        var a = answers[k] || {};
        var li = el("li", "dv-row");
        li.appendChild(el("span", "dv-row__q", p ? promptText(p) : ""));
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
      flyTo(0);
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
          var prompts = pickPractice(data, ctx.level, ctx.course, PER_DIVE, pk || null);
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
      flyTo(0);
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
            var prompts = day && day.prompts ? day.prompts.map(function (id) { return findPrompt(data, id); }).filter(Boolean) : pickDaily(data, lvl, dk, ctx.course, PER_DIVE);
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
      jumpTo(150);
      screen.appendChild(topBar(T("party"), lobby));
      screen.appendChild(el("p", "dv-sub", T("partySub")));
      if (!partyNames.length) partyNames = [T("player", { n: "1" }), T("player", { n: "2" })];
      var list = el("div", "dv-players");
      function draw() {
        list.innerHTML = "";
        partyNames.forEach(function (name, k) {
          var row = el("div", "dv-player");
          var ic = el("span", "dv-player__icon");
          ic.innerHTML = ART.balloon;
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
      jumpTo(300);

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
        ic.innerHTML = ART.balloon;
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
            f.innerHTML = ART.balloon;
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
        card.appendChild(el("h4", "dv-card__q", promptText(cat)));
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
          pop.innerHTML = ART.balloon;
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
          if (!res.ok && res.suggest) {
            showSuggestion(msg, T("didYouMean", { w: res.suggest.w }), T("yesThat"), res.suggest, function (sg) {
              if (over) return;
              input.value = sg.w;
              form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true }));
            });
            return;
          }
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
          flyTo(Math.min(7000, currentDepth + TIERS[res.tier].pts * 10));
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
        burst(box, 30, "#ff8fd0");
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
