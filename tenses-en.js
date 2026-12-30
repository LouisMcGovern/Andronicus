/* English tenses timeline (for French speakers).
 * Each tense: { id, pos: "past" | "bridge" | "present" | "future" | "off", level (where it's taught first),
 *   name: {fr,en}, short (the shape, e.g. "I played"), use: {fr,en}, form: [lines], trap: {fr,en},
 *   ex: [examples], irreg: "v2" | "v3" | "" , note: {fr,en} (what to watch when the verb is irregular),
 *   sets: { beginner|intermediate|advanced: [questions] } }  — question format as in grammar-en.js.
 * ANDRONICUS_VERB_FREQUENCY: irregular verbs from most to least common (the rest follow alphabetically).
 */
window.ANDRONICUS_VERB_FREQUENCY = [
  "be", "have", "do", "say", "go", "get", "make", "know", "think", "take", "see", "come", "give", "find",
  "tell", "become", "leave", "feel", "put", "bring", "begin", "keep", "hold", "write", "stand", "hear",
  "let", "mean", "set", "meet", "run", "pay", "sit", "speak", "lie", "lead", "read", "grow", "lose",
  "fall", "send", "build", "understand", "draw", "break", "spend", "cut", "rise", "drive", "buy", "wear",
  "choose", "throw", "catch", "win", "forget", "sell", "teach", "fight", "eat", "drink", "sleep", "swim",
  "sing", "fly", "ride", "wake", "hide", "steal", "shut", "hit", "hurt", "cost", "shake", "bite", "freeze",
  "forgive", "lend", "feed", "light", "ring", "blow", "dig", "sink", "spread", "stick", "beat", "bend",
];

window.ANDRONICUS_TENSES_EN = [
  /* ---------------- PRESENT ---------------- */
  {
    id: "present-simple", pos: "present", level: "beginner",
    name: { fr: "Présent simple", en: "Present simple" }, short: "I play · she plays",
    use: {
      fr: "Les habitudes, les routines et les choses toujours vraies.",
      en: "Habits, routines and things that are always true.",
    },
    form: ["+ I / you / we / they play · he / she / it plays", "– I don't play · she doesn't play", "? Do you play? · Does she play?"],
    trap: {
      fr: "N'oublie pas le -s avec he, she, it : she plays. Mais après doesn't / does, plus de -s : she doesn't play.",
      en: "Don't forget the -s with he, she, it: she plays. But after doesn't / does, no -s: she doesn't play.",
    },
    ex: ["I **play** football every Saturday.", "She **works** in a bank.", "Water **boils** at 100 degrees.", "We **don't watch** TV in the morning."],
    irreg: "",
    note: {
      fr: "Pas de verbes irréguliers au présent simple, seulement quelques pièges d'orthographe : be → I am, you are, he is · have → he has · do → he does · go → he goes · -ss, -sh, -ch, -x → + es (watches) · consonne + y → ies (studies).",
      en: "No irregular verbs in the present simple, only a few spelling traps: be → I am, you are, he is · have → he has · do → he does · go → he goes · -ss, -sh, -ch, -x → + es (watches) · consonant + y → ies (studies).",
    },
    sets: {
      beginner: [
        ["mc", "My brother ___ in a restaurant.", "work", "works", ["work", "working", "is work"], "he (my brother) → + s.", "he (my brother) → + s."],
        ["mc", "I ___ to school by bus.", "go", "go", ["goes", "going", "am go"], "I → pas de -s.", "I → no -s."],
        ["mc", "She ___ TV every evening.", "watch", "watches", ["watchs", "watch", "watching"], "-ch → + es.", "-ch → + es."],
        ["mc", "We ___ like spicy food.", "negative", "don't", ["doesn't", "aren't", "not"], "we → don't.", "we → don't."],
        ["mc", "My dad ___ coffee.", "negative, drink", "doesn't drink", ["don't drink", "doesn't drinks", "not drink"], "he → doesn't + verbe sans -s.", "he → doesn't + verb with no -s."],
        ["mc", "___ your sister live in Dublin?", "", "Does", ["Do", "Is", "Are"], "your sister = she → Does.", "your sister = she → Does."],
        ["spot", "He *have* two cats.", "has", "have → he has.", "have → he has."],
        ["build", "My mum works in a hospital."],
      ],
      intermediate: [
        ["mc", "The train ___ at 7.15 every morning.", "leave", "leaves", ["leave", "is leaving", "leaving"], "Un horaire fixe → présent simple.", "A fixed timetable → present simple."],
        ["mc", "She ___ French and German.", "speak", "speaks", ["is speaking", "speak", "speaking"], "Une vérité générale → présent simple + s.", "A general truth → present simple + s."],
        ["mc", "How often ___ to the gym?", "you, go", "do you go", ["are you going", "you go", "does you go"], "Question d'habitude → do you go.", "Question about a habit → do you go."],
        ["type", "He ___ English at university.", "study", ["studies"], "Consonne + y → ies.", "Consonant + y → ies."],
        ["spot", "My sister *don't* like horror films.", "doesn't", "she → doesn't.", "she → doesn't."],
        ["sort", ["Présent simple", "Present simple"], ["Présent continu", "Present continuous"], [["every day", 0], ["right now", 1], ["always", 0], ["at the moment", 1], ["usually", 0], ["Look!", 1]]],
      ],
    },
  },
  {
    id: "present-continuous", pos: "present", level: "beginner",
    name: { fr: "Présent continu", en: "Present continuous" }, short: "I am playing",
    use: {
      fr: "Ce qui se passe maintenant, en ce moment. Aussi pour un projet déjà organisé.",
      en: "What is happening now, at the moment. Also for plans that are already arranged.",
    },
    form: ["+ I am / you are / she is + verbe-ing", "– I'm not playing · she isn't playing", "? Are you playing? · Is she playing?"],
    trap: {
      fr: "Le français dit « je mange » pour les deux. En anglais : en ce moment → I'm eating · d'habitude → I eat. Et certains verbes (like, love, know, want, understand) ne se mettent presque jamais en -ing.",
      en: "French says « je mange » for both. In English: right now → I'm eating · usually → I eat. And some verbs (like, love, know, want, understand) almost never take -ing.",
    },
    ex: ["Look! It's **raining**.", "I**'m doing** my homework now.", "They **aren't listening**.", "We**'re meeting** Tom tomorrow."],
    irreg: "",
    note: {
      fr: "Pas d'irréguliers, mais attention à l'orthographe du -ing : write → writing (on enlève le e) · run → running, swim → swimming (on double) · lie → lying.",
      en: "No irregulars, but watch the -ing spelling: write → writing (drop the e) · run → running, swim → swimming (double it) · lie → lying.",
    },
    sets: {
      beginner: [
        ["mc", "Quiet! The baby ___.", "sleep", "is sleeping", ["sleeps", "are sleeping", "sleeping"], "Maintenant → is + -ing.", "Right now → is + -ing."],
        ["mc", "I ___ my homework at the moment.", "do", "am doing", ["do", "doing", "is doing"], "at the moment → am + -ing.", "at the moment → am + -ing."],
        ["mc", "Look! They ___ in the rain.", "dance", "are dancing", ["dance", "is dancing", "dancing"], "they → are + -ing.", "they → are + -ing."],
        ["mc", "She ___ a letter now.", "write", "is writing", ["is writeing", "writes", "is write"], "write → writing (on enlève le e).", "write → writing (drop the e)."],
        ["mc", "We ___ TV right now.", "negative, watch", "aren't watching", ["don't watching", "isn't watching", "not watch"], "we → aren't + -ing.", "we → aren't + -ing."],
        ["spot", "I *am swiming* in the pool.", "am swimming", "swim → swimming (on double le m).", "swim → swimming (double the m)."],
        ["build", "What are you doing now?"],
      ],
      intermediate: [
        ["mc", "I ___ my grandparents this weekend. It's all arranged.", "visit", "am visiting", ["visit", "visits", "will visiting"], "Projet organisé → présent continu.", "Arranged plan → present continuous."],
        ["mc", "I ___ what you mean.", "understand", "understand", ["am understanding", "understanding", "am understand"], "understand ne se met pas en -ing.", "understand doesn't take -ing."],
        ["mc", "She ___ her mum a lot these days.", "help", "is helping", ["is help", "help", "helping"], "these days (en ce moment, temporaire) → continu.", "these days (temporary) → continuous."],
        ["spot", "I *am knowing* the answer.", "know", "know ne se met pas en -ing.", "know doesn't take -ing."],
        ["sort", ["Maintenant", "Right now"], ["Habitude", "Habit"], [["I'm reading a book.", 0], ["I read every night.", 1], ["She's cooking dinner.", 0], ["She cooks on Sundays.", 1]]],
      ],
    },
  },

  /* ---------------- PAST ---------------- */
  {
    id: "past-simple", pos: "past", level: "beginner",
    name: { fr: "Prétérit (past simple)", en: "Past simple" }, short: "I played · I went",
    use: {
      fr: "Une action terminée dans le passé, à un moment précis (hier, en 2020, la semaine dernière).",
      en: "A finished action in the past, at a specific time (yesterday, in 2020, last week).",
    },
    form: ["+ verbe + ed (played) ou forme irrégulière (went)", "– I didn't play · I didn't go", "? Did you play? · Did you go?"],
    trap: {
      fr: "Après didn't et did, on remet la forme de base : I didn't go (pas « didn't went »). Et « hier j'ai mangé » = I ate yesterday (pas « I have eaten yesterday »).",
      en: "After didn't and did, go back to the base form: I didn't go (not « didn't went »). And « hier j'ai mangé » = I ate yesterday (not « I have eaten yesterday »).",
    },
    ex: ["I **played** tennis yesterday.", "We **went** to Spain last summer.", "She **didn't see** the film.", "**Did** you **eat** breakfast?"],
    irreg: "v2",
    note: {
      fr: "Ici on utilise la 2e colonne (le prétérit). Les verbes réguliers prennent -ed, les irréguliers ci-dessous changent.",
      en: "This uses the 2nd column (past simple). Regular verbs take -ed, the irregular verbs below change.",
    },
    sets: {
      beginner: [
        ["mc", "Yesterday I ___ to the cinema.", "go", "went", ["goed", "go", "gone"], "go → went (irrégulier).", "go → went (irregular)."],
        ["mc", "Yesterday we ___ football after school.", "play", "played", ["plaied", "play", "playing"], "Régulier → + ed.", "Regular → + ed."],
        ["mc", "She ___ a cake for my last birthday.", "make", "made", ["maked", "make", "makes"], "make → made.", "make → made."],
        ["mc", "I ___ my homework last night.", "negative, do", "didn't do", ["didn't did", "don't do", "not did"], "didn't + forme de base.", "didn't + base form."],
        ["mc", "___ you see Tom yesterday?", "", "Did", ["Do", "Were", "Have"], "Question au passé → Did.", "Past question → Did."],
        ["type", "Last summer we ___ in a tent.", "sleep", ["slept"], "sleep → slept.", "sleep → slept."],
        ["spot", "I didn't *bought* anything.", "buy", "Après didn't → forme de base : buy.", "After didn't → base form: buy."],
        ["build", "Did you have a good weekend?"],
      ],
      intermediate: [
        ["type", "She ___ me a postcard from Rome last week.", "send", ["sent"], "send → sent.", "send → sent."],
        ["type", "I ___ my phone on the bus yesterday.", "leave", ["left"], "leave → left.", "leave → left."],
        ["type", "They ___ the match 3–1 last night.", "win", ["won"], "win → won.", "win → won."],
        ["type", "He ___ a new car last month.", "buy", ["bought"], "buy → bought.", "buy → bought."],
        ["type", "We ___ her the whole story yesterday.", "tell", ["told"], "tell → told.", "tell → told."],
        ["spot", "I *have seen* her yesterday.", "saw", "yesterday = moment précis → prétérit : saw.", "yesterday = finished time → past simple: saw."],
        ["spot", "The film *begun* at eight.", "began", "begin → began (prétérit) · begun est le participe.", "begin → began (past) · begun is the participle."],
      ],
    },
  },
  {
    id: "past-continuous", pos: "past", level: "intermediate",
    name: { fr: "Passé continu", en: "Past continuous" }, short: "I was playing",
    use: {
      fr: "Une action en cours à un moment du passé, souvent interrompue par une autre (prétérit). C'est souvent un imparfait en français.",
      en: "An action in progress at a moment in the past, often interrupted by another action (past simple).",
    },
    form: ["+ I / he / she was + -ing · you / we / they were + -ing", "– I wasn't playing · they weren't playing", "? Was she playing? · Were you playing?"],
    trap: {
      fr: "L'action longue → was + -ing, l'action courte qui coupe → prétérit : I was cooking when the phone rang.",
      en: "Long action → was + -ing, short action that interrupts → past simple: I was cooking when the phone rang.",
    },
    ex: ["At 8 o'clock I **was having** dinner.", "She **was reading** when I arrived.", "They **weren't listening**.", "What **were** you **doing**?"],
    irreg: "",
    note: {
      fr: "Pas de verbes irréguliers : seulement was / were + -ing. Attention : I / he / she / it → was · you / we / they → were.",
      en: "No irregular verbs: just was / were + -ing. Watch out: I / he / she / it → was · you / we / they → were.",
    },
    sets: {
      intermediate: [
        ["mc", "I ___ TV when you called.", "watch", "was watching", ["watching", "were watching", "am watching"], "Action en cours interrompue → was + -ing.", "Action in progress, interrupted → was + -ing."],
        ["mc", "They ___ football when it started to rain.", "play", "were playing", ["was playing", "playing", "are playing"], "they → were + -ing.", "they → were + -ing."],
        ["mc", "While she was walking home, she ___ a fox.", "see", "saw", ["was seeing", "seen", "sees"], "L'action courte → prétérit.", "The short action → past simple."],
        ["mc", "What ___ at 10 pm last night?", "you, do", "were you doing", ["did you doing", "was you doing", "you were doing"], "Question → were you + -ing.", "Question → were you + -ing."],
        ["spot", "We *was waiting* for the bus.", "were waiting", "we → were.", "we → were."],
        ["build", "I was sleeping when the alarm rang."],
      ],
    },
  },
  {
    id: "present-perfect", pos: "bridge", level: "intermediate",
    name: { fr: "Present perfect", en: "Present perfect" }, short: "I have played",
    use: {
      fr: "Un lien entre le passé et maintenant : une expérience de vie (ever, never), un résultat visible maintenant, ou quelque chose qui dure encore (for, since). On ne dit PAS quand.",
      en: "A link between the past and now: a life experience (ever, never), a result you can see now, or something still going on (for, since). You do NOT say when.",
    },
    form: ["+ I / you / we / they have + participe · he / she has + participe", "– I haven't finished · she hasn't finished", "? Have you finished? · Has she finished?"],
    trap: {
      fr: "« J'ai vu ce film hier » = I saw (moment précis). « J'ai déjà vu ce film » = I have seen (pas de moment). Et « j'habite ici depuis 2 ans » = I have lived here for 2 years (pas « I live here since »).",
      en: "« J'ai vu ce film hier » = I saw (specific time). « J'ai déjà vu ce film » = I have seen (no time). And « j'habite ici depuis 2 ans » = I have lived here for 2 years.",
    },
    ex: ["I **have been** to London three times.", "She **has lost** her keys (she can't get in).", "We **have lived** here since 2020.", "**Have** you ever **eaten** sushi?"],
    irreg: "v3",
    note: {
      fr: "Ici on utilise la 3e colonne (le participe passé). Les verbes réguliers prennent -ed, les irréguliers ci-dessous changent.",
      en: "This uses the 3rd column (past participle). Regular verbs take -ed, the irregular verbs below change.",
    },
    sets: {
      intermediate: [
        ["mc", "I ___ that film three times already.", "see", "have seen", ["see", "have saw", "has seen"], "Expérience, pas de moment → have + participe.", "Experience, no time given → have + participle."],
        ["mc", "She ___ to Japan.", "never, be", "has never been", ["never was", "has never be", "have never been"], "Expérience de vie + she → has never been.", "Life experience + she → has never been."],
        ["mc", "We ___ here since 2019.", "live", "have lived", ["live", "lived", "are living"], "Depuis (encore vrai) → have + participe.", "Since (still true) → have + participle."],
        ["mc", "I ___ him last week.", "meet", "met", ["have met", "have meet", "meet"], "last week = moment précis → prétérit.", "last week = finished time → past simple."],
        ["mc", "___ you ever ___ a horse?", "ride", "Have / ridden", ["Did / rode", "Have / rode", "Has / ridden"], "ever → Have + participe (ridden).", "ever → Have + participle (ridden)."],
        ["type", "Oh no! I've ___ my glasses.", "break", ["broken"], "Participe passé de break → broken.", "Past participle of break → broken."],
        ["spot", "I *have finished* my homework yesterday.", "finished", "yesterday → prétérit : I finished.", "yesterday → past simple: I finished."],
        ["sort", ["Moment précis → prétérit", "Specific time → past simple"], ["Pas de moment → present perfect", "No time → present perfect"], [["yesterday", 0], ["ever", 1], ["in 2015", 0], ["never", 1], ["last night", 0], ["already", 1]]],
      ],
      advanced: [
        ["type", "She has ___ three books this year.", "write", ["written"], "write → written.", "write → written."],
        ["type", "Have you ___ the news?", "hear", ["heard"], "hear → heard.", "hear → heard."],
        ["type", "Prices have ___ by 10 %.", "rise", ["risen"], "rise → risen.", "rise → risen."],
        ["type", "I haven't ___ him for years.", "see", ["seen"], "see → seen.", "see → seen."],
        ["mc", "This is the best meal I ___.", "ever, eat", "have ever eaten", ["ever ate", "have ever ate", "had ever eaten"], "the best … I have ever + participe.", "the best … I have ever + participle."],
        ["spot", "How long *do you know* her?", "have you known", "Durée jusqu'à maintenant → How long have you known…", "Duration up to now → How long have you known…"],
      ],
    },
  },
  {
    id: "present-perfect-continuous", pos: "bridge", level: "advanced",
    name: { fr: "Present perfect continu", en: "Present perfect continuous" }, short: "I have been playing",
    use: {
      fr: "Une activité qui a commencé dans le passé et qui continue maintenant (ou vient de s'arrêter). On insiste sur la durée.",
      en: "An activity that started in the past and is still going on (or has just stopped). The focus is on how long.",
    },
    form: ["+ I have been + -ing · she has been + -ing", "– I haven't been sleeping well", "? How long have you been waiting?"],
    trap: {
      fr: "« J'attends depuis une heure » = I have been waiting for an hour (pas « I wait since one hour »).",
      en: "« J'attends depuis une heure » = I have been waiting for an hour (not « I wait since one hour »).",
    },
    ex: ["I**'ve been learning** English for five years.", "It **has been raining** all day.", "You look tired. **Have** you **been running**?", "How long **have** you **been waiting**?"],
    irreg: "",
    note: {
      fr: "Pas de verbes irréguliers : seulement have / has been + -ing.",
      en: "No irregular verbs: just have / has been + -ing.",
    },
    sets: {
      advanced: [
        ["mc", "I ___ for the bus for 20 minutes and it still isn't here!", "wait", "have been waiting", ["am waiting", "wait", "have waited since"], "Depuis + durée qui continue → have been + -ing.", "Duration still going on → have been + -ing."],
        ["mc", "She ___ all morning, so she's exhausted.", "study", "has been studying", ["have been studying", "is studying since", "studies"], "she → has been + -ing.", "she → has been + -ing."],
        ["mc", "Your eyes are red. ___ you ___?", "cry", "Have / been crying", ["Did / cry", "Are / crying", "Has / been crying"], "Résultat visible d'une activité récente → Have you been crying?", "Visible result of a recent activity → Have you been crying?"],
        ["mc", "I've ___ three emails this morning.", "write, how many", "written", ["been writing", "wrote", "writing"], "On compte le résultat (trois) → present perfect simple : written.", "Counting the result (three) → present perfect simple: written."],
        ["spot", "I *am living* here since 2018.", "have been living", "Depuis 2018 et encore maintenant → have been living.", "Since 2018 and still now → have been living."],
        ["build", "How long have you been learning French?"],
      ],
    },
  },
  {
    id: "past-perfect", pos: "past", level: "intermediate",
    name: { fr: "Plus-que-parfait (past perfect)", en: "Past perfect" }, short: "I had played",
    use: {
      fr: "L'action la plus ancienne quand on raconte deux actions passées : elle s'était passée AVANT l'autre.",
      en: "The earlier of two past actions: it had happened BEFORE the other one.",
    },
    form: ["+ had + participe passé (pour toutes les personnes)", "– I hadn't seen it", "? Had you met him before?"],
    trap: {
      fr: "Ne l'utilise que pour montrer qu'une chose s'est passée AVANT une autre. Pour une seule action passée, le prétérit suffit.",
      en: "Only use it to show something happened BEFORE something else. For one past action, the past simple is enough.",
    },
    ex: ["When I arrived, the film **had started**.", "She **had** never **flown** before that trip.", "We **hadn't eaten**, so we were hungry.", "**Had** you **met** him before?"],
    irreg: "v3",
    note: {
      fr: "On utilise la 3e colonne (le participe passé), comme au present perfect.",
      en: "This uses the 3rd column (past participle), like the present perfect.",
    },
    sets: {
      intermediate: [
        ["mc", "When we got to the station, the train ___.", "leave", "had left", ["had leave", "has left", "have left"], "Le train est parti AVANT notre arrivée → had left.", "The train left BEFORE we arrived → had left."],
        ["mc", "I was nervous because I ___ on a plane before.", "never, be", "had never been", ["have never been", "was never", "never was"], "Avant ce moment passé → had never been.", "Before that past moment → had never been."],
        ["mc", "She couldn't pay because she ___ her purse.", "lose", "had lost", ["loses", "has lost", "had lose"], "Perdu avant de vouloir payer → had lost.", "Lost before trying to pay → had lost."],
        ["type", "By the time I woke up, everyone had ___ breakfast.", "eat", ["eaten"], "eat → eaten.", "eat → eaten."],
        ["spot", "When I arrived, they *have already gone*.", "had already gone", "Histoire au passé + avant → had gone.", "Past story + earlier → had gone."],
        ["build", "I had never seen snow before."],
      ],
    },
  },
  {
    id: "past-perfect-continuous", pos: "past", level: "advanced",
    name: { fr: "Plus-que-parfait continu", en: "Past perfect continuous" }, short: "I had been playing",
    use: {
      fr: "Une activité qui durait depuis un moment AVANT une autre action passée.",
      en: "An activity that had been going on for a while BEFORE another past action.",
    },
    form: ["+ had been + -ing", "– I hadn't been sleeping well", "? How long had you been waiting?"],
    trap: {
      fr: "« J'attendais depuis une heure quand il est arrivé » = I had been waiting for an hour when he arrived.",
      en: "« J'attendais depuis une heure quand il est arrivé » = I had been waiting for an hour when he arrived.",
    },
    ex: ["I **had been waiting** for an hour when she called.", "They were tired because they **had been running**.", "It **had been raining**, so the road was wet.", "How long **had** you **been living** there?"],
    irreg: "",
    note: {
      fr: "Pas de verbes irréguliers : seulement had been + -ing.",
      en: "No irregular verbs: just had been + -ing.",
    },
    sets: {
      advanced: [
        ["mc", "She ___ for two hours when the taxi finally came.", "wait", "had been waiting", ["has been waiting", "was waiting since", "waited since"], "Durée avant un moment passé → had been + -ing.", "Duration before a past moment → had been + -ing."],
        ["mc", "The grass was wet because it ___.", "rain", "had been raining", ["has been raining", "rained since", "is raining"], "Cause plus ancienne qui a duré → had been raining.", "Earlier activity that lasted → had been raining."],
        ["mc", "He was out of breath. He ___.", "run", "had been running", ["has been running", "was run", "had run since"], "Activité juste avant, résultat visible au passé.", "Activity just before, visible result in the past."],
        ["mc", "How long ___ there before you moved?", "you, live", "had you been living", ["have you been living", "did you living", "were you lived"], "Avant un autre moment passé → had you been living.", "Before another past moment → had you been living."],
        ["spot", "We *have been driving* for hours when we finally found a hotel.", "had been driving", "Histoire au passé → had been driving.", "Past story → had been driving."],
      ],
    },
  },
  /* ---------------- FUTURE ---------------- */
  {
    id: "going-to", pos: "future", level: "beginner",
    name: { fr: "Futur avec going to", en: "Future with going to" }, short: "I'm going to play",
    use: {
      fr: "Un projet déjà décidé, ou une prédiction qu'on voit arriver (il y a des preuves).",
      en: "A plan you have already decided, or a prediction you can see coming (there is evidence).",
    },
    form: ["+ am / is / are + going to + verbe", "– I'm not going to play", "? Are you going to play?"],
    trap: {
      fr: "N'oublie pas am / is / are : I'm going to (pas « I going to »).",
      en: "Don't forget am / is / are: I'm going to (not « I going to »).",
    },
    ex: ["I**'m going to** study medicine.", "Look at those clouds! It**'s going to** rain.", "We **aren't going to** buy a car.", "What **are** you **going to** do?"],
    irreg: "",
    note: { fr: "Pas d'irréguliers : le verbe reste à la forme de base après going to.", en: "No irregulars: the verb stays in the base form after going to." },
    sets: {
      beginner: [
        ["mc", "I ___ visit my grandma on Sunday. I've decided.", "", "am going to", ["going to", "is going to", "am go to"], "Projet décidé + I → am going to.", "Decided plan + I → am going to."],
        ["mc", "Look at the sky! It ___ rain.", "", "is going to", ["are going to", "going to", "is go to"], "On voit les nuages → it is going to.", "You can see the clouds → it is going to."],
        ["mc", "They ___ watch the match tonight.", "", "are going to", ["is going to", "going to", "are go"], "they → are going to.", "they → are going to."],
        ["mc", "What ___ do after school?", "you", "are you going to", ["you are going to", "do you going to", "are you go to"], "Question → are you going to…?", "Question → are you going to…?"],
        ["spot", "She *going to* start a new job.", "is going to", "Il manque is : She is going to.", "is is missing: She is going to."],
        ["build", "We are going to have a party."],
      ],
    },
  },
  {
    id: "will", pos: "future", level: "beginner",
    name: { fr: "Futur avec will", en: "Future with will" }, short: "I will play",
    use: {
      fr: "Une décision prise sur le moment, une promesse, une offre, ou une prédiction (je pense que…).",
      en: "A decision made on the spot, a promise, an offer, or a prediction (I think…).",
    },
    form: ["+ will + verbe (pareil pour tout le monde) · I'll", "– won't + verbe (= will not)", "? Will you help me?"],
    trap: {
      fr: "Jamais de to après will : I will go (pas « I will to go »). Et pas de -s : she will play.",
      en: "Never to after will: I will go (not « I will to go »). And no -s: she will play.",
    },
    ex: ["It's cold. I**'ll** close the window.", "I promise I **won't** be late.", "I think it **will** be sunny tomorrow.", "**Will** you marry me?"],
    irreg: "",
    note: { fr: "Pas d'irréguliers : will + forme de base.", en: "No irregulars: will + base form." },
    sets: {
      beginner: [
        ["mc", "The phone is ringing. I ___ it!", "décision maintenant", "'ll answer", ["am going to answer", "answer", "'ll to answer"], "Décision sur le moment → will.", "Decision on the spot → will."],
        ["mc", "I promise I ___ tell anyone.", "negative", "won't", ["don't", "willn't", "am not"], "Promesse négative → won't.", "Negative promise → won't."],
        ["mc", "I think Ireland ___ the match.", "win", "will win", ["will wins", "will to win", "wins"], "Prédiction (je pense) → will + forme de base.", "Prediction (I think) → will + base form."],
        ["mc", "___ you help me with this box?", "", "Will", ["Do", "Are", "Going"], "Demande → Will you…?", "Request → Will you…?"],
        ["spot", "She will *calls* you tonight.", "call", "will + forme de base, sans -s.", "will + base form, no -s."],
        ["sort", ["will (décision maintenant)", "will (decided now)"], ["going to (déjà prévu)", "going to (already planned)"], [["Oh, I'll have the soup, please.", 0], ["I've booked a table. We're going to eat out.", 1], ["Wait, I'll help you!", 0], ["She's going to study law next year.", 1]]],
      ],
    },
  },
  {
    id: "future-continuous", pos: "future", level: "advanced",
    name: { fr: "Futur continu", en: "Future continuous" }, short: "I will be playing",
    use: {
      fr: "Une action en cours à un moment précis du futur.",
      en: "An action in progress at a specific moment in the future.",
    },
    form: ["+ will be + -ing", "– I won't be working tomorrow", "? Will you be using the car tonight?"],
    trap: {
      fr: "« Demain à cette heure-ci, je serai en train de voyager » = This time tomorrow I'll be travelling.",
      en: "« This time tomorrow I'll be travelling » = I will be in the middle of travelling then.",
    },
    ex: ["This time tomorrow I**'ll be lying** on a beach.", "At 9 o'clock she **will be teaching**.", "Don't call at 7, we**'ll be eating**.", "**Will** you **be using** your laptop later?"],
    irreg: "",
    note: { fr: "Pas d'irréguliers : will be + -ing.", en: "No irregulars: will be + -ing." },
    sets: {
      advanced: [
        ["mc", "This time next week I ___ in Spain.", "relax", "will be relaxing", ["will relax", "am relaxing", "will have relaxed"], "En cours à un moment futur → will be + -ing.", "In progress at a future moment → will be + -ing."],
        ["mc", "Don't phone at 8 — we ___ dinner.", "have", "will be having", ["will have had", "have", "are have"], "En cours à 8 h → will be having.", "In progress at 8 → will be having."],
        ["mc", "___ you ___ the car tonight? I'd like to borrow it.", "use", "Will / be using", ["Will / have used", "Do / use", "Are / used"], "Question polie sur un projet → Will you be using…?", "Polite question about plans → Will you be using…?"],
        ["spot", "Don't call me at midnight, I *will sleep* then.", "will be sleeping", "En cours à minuit → will be sleeping.", "In progress at midnight → will be sleeping."],
        ["build", "This time tomorrow we will be flying to Rome."],
      ],
    },
  },
  {
    id: "future-perfect", pos: "future", level: "advanced",
    name: { fr: "Futur antérieur", en: "Future perfect" }, short: "I will have played",
    use: {
      fr: "Une action qui sera terminée AVANT un moment du futur (souvent avec by = d'ici).",
      en: "An action that will be finished BEFORE a moment in the future (often with by).",
    },
    form: ["+ will have + participe passé", "– I won't have finished by Monday", "? Will you have finished by 6?"],
    trap: {
      fr: "« d'ici vendredi » = by Friday (pas « until Friday »).",
      en: "« d'ici vendredi » = by Friday (not « until Friday »).",
    },
    ex: ["By June I **will have finished** my exams.", "She **will have left** by the time you arrive.", "We **won't have saved** enough by then.", "**Will** you **have read** it by Monday?"],
    irreg: "v3",
    note: { fr: "On utilise la 3e colonne (le participe passé).", en: "This uses the 3rd column (past participle)." },
    sets: {
      advanced: [
        ["mc", "By 2030 scientists ___ a cure.", "find", "will have found", ["are finding", "will have find", "have found"], "Terminé avant 2030 → will have + participe.", "Finished before 2030 → will have + participle."],
        ["mc", "I ___ the report by Friday, I promise.", "finish", "will have finished", ["will be finishing", "finish", "will finished"], "by Friday → will have finished.", "by Friday → will have finished."],
        ["type", "By the end of the year she will have ___ 20 countries.", "visit", ["visited"], "Régulier → visited.", "Regular → visited."],
        ["type", "By tonight I will have ___ ten kilometres.", "run", ["run"], "run → run (participe identique).", "run → run (same participle)."],
        ["spot", "The film will have finished *until* ten o'clock.", "by", "d'ici → by.", "« d'ici » → by."],
      ],
    },
  },

  /* ---------------- OFF THE TIMELINE ---------------- */
  {
    id: "conditionals", pos: "off", level: "intermediate",
    name: { fr: "Les conditionnels (if…)", en: "Conditionals (if…)" }, short: "If I had…, I would…",
    use: {
      fr: "Les phrases avec if. 0 = toujours vrai · 1 = possible dans le futur · 2 = imaginaire maintenant · 3 = imaginaire dans le passé (regret) · mixte = passé imaginaire → résultat maintenant.",
      en: "Sentences with if. 0 = always true · 1 = possible in the future · 2 = imaginary now · 3 = imaginary in the past (regret) · mixed = imaginary past → result now.",
    },
    form: ["0 : If + présent, présent — If you heat ice, it melts.", "1 : If + présent, will — If it rains, I'll stay home.", "2 : If + prétérit, would — If I had money, I would travel.", "3 : If + had + participe, would have + participe — If I had studied, I would have passed.", "mixte : If + had + participe, would + verbe — If I had slept, I wouldn't be tired now."],
    trap: {
      fr: "Jamais de will ou would juste après if : If I have time (pas « If I will have »), If I had (pas « If I would have »).",
      en: "Never will or would right after if: If I have time (not « If I will have »), If I had (not « If I would have »).",
    },
    ex: ["If you **mix** red and blue, you **get** purple.", "If it **rains**, we**'ll stay** inside.", "If I **were** you, I **would** apologise.", "If she **had left** earlier, she **would have caught** the train."],
    irreg: "v3",
    note: { fr: "Le 3e conditionnel utilise la 3e colonne (participe passé), le 2e la 2e colonne (prétérit).", en: "The 3rd conditional uses the 3rd column (past participle), the 2nd uses the 2nd column (past simple)." },
    sets: {
      intermediate: [
        ["mc", "If you heat water to 100 °C, it ___.", "boil", "boils", ["will boiled", "would boil", "boiled"], "Toujours vrai → 0 : présent.", "Always true → zero: present."],
        ["mc", "If it ___ tomorrow, we'll cancel the picnic.", "rain", "rains", ["will rain", "would rain", "rained"], "Jamais will après if → rains.", "Never will after if → rains."],
        ["mc", "If I won the lottery, I ___ a house.", "buy", "would buy", ["will buy", "buy", "bought"], "Imaginaire → would + verbe.", "Imaginary → would + verb."],
        ["mc", "If I ___ you, I'd take the job.", "be", "were", ["am", "will be", "would be"], "Conseil : If I were you…", "Advice: If I were you…"],
        ["mc", "If she studies, she ___ the exam.", "pass", "will pass", ["would pass", "passes will", "passed"], "Possible dans le futur → will.", "Possible in the future → will."],
        ["spot", "If I *would have* more time, I would learn the guitar.", "had", "Pas de would après if → If I had.", "No would after if → If I had."],
        ["sort", ["Possible (1er)", "Possible (1st)"], ["Imaginaire (2e)", "Imaginary (2nd)"], [["If it's sunny, we'll go out.", 0], ["If I were a bird, I'd fly.", 1], ["If you call me, I'll come.", 0], ["If I had wings, I would fly.", 1]]],
      ],
      advanced: [
        ["mc", "If I had known, I ___ you.", "tell", "would have told", ["would tell", "will have told", "had told"], "Passé imaginaire → would have + participe.", "Imaginary past → would have + participle."],
        ["mc", "If he ___ harder, he would have passed.", "study", "had studied", ["studied", "would have studied", "has studied"], "3e conditionnel → If + had + participe.", "3rd conditional → If + had + participle."],
        ["mc", "If I had gone to bed earlier, I ___ so tired now.", "not be", "wouldn't be", ["wouldn't have been", "won't be", "hadn't been"], "Mixte : passé → résultat maintenant (now) → would + verbe.", "Mixed: past → result now → would + verb."],
        ["mc", "We would have won ___ the referee hadn't made that mistake.", "", "if", ["unless", "when", "although"], "Condition → if.", "Condition → if."],
        ["type", "If you had asked me, I would have ___ you.", "help", ["helped"], "would have + participe passé.", "would have + past participle."],
        ["spot", "If I *would have seen* you, I would have said hello.", "had seen", "Après if → had seen.", "After if → had seen."],
        ["build", "If I had known, I would have come."],
      ],
    },
  },
  {
    id: "modals", pos: "off", level: "beginner",
    name: { fr: "Les modaux (can, must, should…)", en: "Modal verbs (can, must, should…)" }, short: "I can · you should",
    use: {
      fr: "can = pouvoir / savoir faire · should = conseil (tu devrais) · must = obligation forte · have to = obligation (règle) · don't have to = pas obligé · mustn't = interdit · should have / might have / must have = au passé (regret, hypothèse).",
      en: "can = ability / permission · should = advice · must = strong obligation · have to = rule · don't have to = not necessary · mustn't = not allowed · should have / might have / must have = about the past.",
    },
    form: ["modal + verbe de base, pareil pour tout le monde : she can swim", "– can't, shouldn't, mustn't", "passé : should have + participe · might have + participe · must have + participe"],
    trap: {
      fr: "Pas de to et pas de -s après un modal : She can swim (pas « She cans to swim »). Et attention : mustn't = interdit, mais don't have to = pas obligé.",
      en: "No to and no -s after a modal: She can swim (not « She cans to swim »). And careful: mustn't = forbidden, but don't have to = not necessary.",
    },
    ex: ["I **can** speak three languages.", "You **should** drink more water.", "You **mustn't** use your phone here.", "I **should have** listened to you."],
    irreg: "v3",
    note: { fr: "Les modaux au passé (should have, must have…) utilisent la 3e colonne (participe passé).", en: "Past modals (should have, must have…) use the 3rd column (past participle)." },
    sets: {
      beginner: [
        ["mc", "My little sister ___ ride a bike. She's only two.", "", "can't", ["can", "doesn't can", "cans"], "Elle ne sait pas → can't.", "She isn't able → can't."],
        ["mc", "___ you swim?", "", "Can", ["Do", "Are", "Does"], "Question sur une capacité → Can you…?", "Question about ability → Can you…?"],
        ["mc", "He can ___ very fast.", "run", "run", ["runs", "to run", "running"], "can + forme de base.", "can + base form."],
        ["spot", "She *cans* play the piano.", "can", "Pas de -s après she : she can.", "No -s after she: she can."],
        ["build", "Can you help me, please?"],
      ],
      intermediate: [
        ["mc", "You look tired. You ___ go to bed.", "conseil", "should", ["ought", "musts", "have"], "Un conseil → should.", "Advice → should."],
        ["mc", "You ___ smoke in the hospital. It's forbidden.", "", "mustn't", ["don't have to", "shouldn't to", "can"], "Interdit → mustn't.", "Forbidden → mustn't."],
        ["mc", "Tomorrow is Saturday, so I ___ get up early.", "pas obligé", "don't have to", ["mustn't", "haven't", "can't to"], "Pas obligé → don't have to.", "Not necessary → don't have to."],
        ["mc", "In my school we ___ wear a uniform. It's the rule.", "", "have to", ["has to", "having to", "can"], "Règle → have to.", "Rule → have to."],
        ["spot", "You should *to* revise for the test.", "—", "Pas de to après should.", "No to after should."],
        ["sort", ["Interdit (mustn't)", "Forbidden (mustn't)"], ["Pas obligé (don't have to)", "Not necessary (don't have to)"], [["You can't park here.", 0], ["It's free, you needn't pay.", 1], ["No phones in the exam!", 0], ["Wear what you like, there's no uniform.", 1]]],
      ],
      advanced: [
        ["mc", "I failed. I ___ harder.", "regret", "should have studied", ["should study", "must have studied", "should have study"], "Regret du passé → should have + participe.", "Past regret → should have + participle."],
        ["mc", "The ground is wet. It ___ in the night.", "sûr à 90 %", "must have rained", ["should have rained", "must rain", "can have rained"], "Déduction presque sûre sur le passé → must have.", "Near-certain deduction about the past → must have."],
        ["mc", "I'm not sure where Tom is. He ___ the bus.", "peut-être", "might have missed", ["must have missed", "should have missed", "might miss"], "Possibilité dans le passé → might have.", "Past possibility → might have."],
        ["mc", "She ___ seen me — she was asleep!", "impossible", "can't have", ["mustn't have", "shouldn't have", "might have"], "Impossible dans le passé → can't have.", "Impossible in the past → can't have."],
        ["type", "You shouldn't have ___ so much cake.", "eat", ["eaten"], "should have + participe → eaten.", "should have + participle → eaten."],
        ["spot", "He *must have forget* his keys.", "must have forgotten", "must have + participe passé : forgotten.", "must have + past participle: forgotten."],
      ],
    },
  },
  {
    id: "imperative", pos: "off", level: "beginner",
    name: { fr: "L'impératif (ordres, conseils)", en: "The imperative (orders, instructions)" }, short: "Sit down! · Don't run!",
    use: {
      fr: "Pour donner un ordre, une instruction ou un conseil. Let's = proposer de faire quelque chose ensemble.",
      en: "To give an order, an instruction or advice. Let's = suggesting doing something together.",
    },
    form: ["+ verbe de base : Open the door.", "– Don't + verbe : Don't touch!", "nous : Let's + verbe : Let's go!"],
    trap: {
      fr: "Pas de sujet : Close the window (pas « You close the window »). Pour être poli, ajoute please.",
      en: "No subject: Close the window (not « You close the window »). To be polite, add please.",
    },
    ex: ["**Sit** down, please.", "**Don't** forget your keys!", "**Let's** have a pizza.", "**Turn** left at the bank."],
    irreg: "",
    note: { fr: "Pas d'irréguliers : toujours la forme de base (sauf be : Be quiet! · Don't be late!).", en: "No irregulars: always the base form (be: Be quiet! · Don't be late!)." },
    sets: {
      beginner: [
        ["mc", "___ your books on page 10.", "", "Open", ["Opens", "You open", "Opening"], "Ordre → forme de base, sans sujet.", "Order → base form, no subject."],
        ["mc", "___ touch the oven, it's hot!", "", "Don't", ["Not", "No", "Doesn't"], "Interdiction → Don't + verbe.", "Prohibition → Don't + verb."],
        ["mc", "It's sunny. ___ go to the beach!", "", "Let's", ["Lets", "Let us to", "We let"], "Proposition pour nous → Let's.", "Suggestion for us → Let's."],
        ["mc", "___ quiet, the baby is sleeping.", "be", "Be", ["Are", "Is", "Being"], "Impératif de be → Be.", "Imperative of be → Be."],
        ["spot", "*Don't to* run in the corridor!", "Don't", "Pas de to après Don't.", "No to after Don't."],
        ["build", "Don't forget your homework."],
      ],
    },
  },
  {
    id: "passive", pos: "off", level: "intermediate",
    name: { fr: "La voix passive", en: "The passive" }, short: "It was built in 1900",
    use: {
      fr: "Quand l'action est plus importante que la personne qui la fait. En français on dit souvent « on » : on parle anglais ici = English is spoken here.",
      en: "When the action matters more than who does it. French often uses « on »: on parle anglais ici = English is spoken here.",
    },
    form: ["be (au bon temps) + participe passé", "présent : is / are made · passé : was / were made", "present perfect : has / have been made · futur : will be made", "en cours : is being made · modal : must be made"],
    trap: {
      fr: "Le verbe be se met au temps de la phrase, le participe ne change jamais : The road is being repaired (en ce moment).",
      en: "The verb be takes the tense, the participle never changes: The road is being repaired (right now).",
    },
    ex: ["English **is spoken** all over the world.", "The bridge **was built** in 1998.", "My bike **has been stolen**!", "The results **will be announced** tomorrow."],
    irreg: "v3",
    note: { fr: "Le passif utilise toujours la 3e colonne (participe passé).", en: "The passive always uses the 3rd column (past participle)." },
    sets: {
      intermediate: [
        ["mc", "Cheese ___ from milk.", "make", "is made", ["is maked", "makes", "made"], "Présent passif → is + participe.", "Present passive → is + participle."],
        ["mc", "This castle ___ in 1250.", "build", "was built", ["is built", "was build", "built"], "En 1250 → passé → was built.", "In 1250 → past → was built."],
        ["mc", "The windows ___ every week.", "clean", "are cleaned", ["is cleaned", "are clean", "cleaned"], "windows est pluriel → are cleaned.", "windows is plural → are cleaned."],
        ["type", "The letter was ___ by my grandfather.", "write", ["written"], "Participe passé → written.", "Past participle → written."],
        ["spot", "My phone *was steal* on the bus.", "was stolen", "be + participe passé : stolen.", "be + past participle: stolen."],
        ["build", "The house was painted last summer."],
      ],
      advanced: [
        ["mc", "The road ___ at the moment, so we can't use it.", "repair", "is being repaired", ["is repaired", "has repaired", "is repairing"], "En cours (at the moment) → is being + participe.", "In progress → is being + participle."],
        ["mc", "The winner ___ yet.", "not choose", "hasn't been chosen", ["hasn't chosen", "isn't choose", "wasn't been chosen"], "yet → present perfect passif : hasn't been chosen.", "yet → present perfect passive: hasn't been chosen."],
        ["mc", "This form must ___ before Friday.", "sign", "be signed", ["signed", "been signed", "be sign"], "Modal + be + participe.", "Modal + be + participle."],
        ["mc", "The thief ___ by the police yesterday.", "catch", "was caught", ["was catched", "has been caught", "caught"], "yesterday → was + participe (caught).", "yesterday → was + participle (caught)."],
        ["type", "The new hospital will be ___ next year.", "open", ["opened"], "will be + participe → opened.", "will be + participle → opened."],
        ["spot", "The results *have been publish* this morning.", "have been published", "Participe passé : published.", "Past participle: published."],
      ],
    },
  },
];
