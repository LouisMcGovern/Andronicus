/* French course tenses timeline (for English speakers). Exercises and irregular forms are built from
 * window.ANDRONICUS_FR_VERBS (irregular-verbs-fr.js), most common verbs first.
 * key = the conjugation table to use (present, pc, imparfait, pqp, futur, conditionnel, subjonctif, imperatif)
 * or "proche" (aller + infinitive, built from aller's present). */
window.ANDRONICUS_TENSES_FR = [
  {
    id: "fr-present", key: "present", pos: "present", level: "beginner",
    name: { fr: "Le présent", en: "Present (le présent)" }, short: "je parle",
    use: {
      en: "What you do usually and what is happening now. French has only one present for « I speak » and « I am speaking ».",
      fr: "Ce qu'on fait d'habitude et ce qui se passe maintenant. Une seule forme pour « I speak » et « I am speaking ».",
    },
    form: ["-er : je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent", "-ir (finir) : je finis, nous finissons", "-re (vendre) : je vends, nous vendons"],
    trap: {
      en: "Don't translate « I am eating » word for word: je mange (not « je suis mangeant »).",
      fr: "Ne traduis pas mot à mot « I am eating » : je mange.",
    },
    ex: ["Je **parle** anglais.", "Nous **habitons** à Paris.", "Ils **finissent** à 17 h.", "Tu **es** fatigué ?"],
  },
  {
    id: "fr-pc", key: "pc", pos: "past", level: "beginner",
    name: { fr: "Le passé composé", en: "Perfect past (passé composé)" }, short: "j'ai parlé",
    use: {
      en: "A finished action in the past: what happened (yesterday I went, I ate).",
      fr: "Une action terminée dans le passé : ce qui s'est passé (hier je suis allé, j'ai mangé).",
    },
    form: ["avoir (au présent) + participe passé : j'ai mangé", "être for movement verbs and reflexives: je suis allé(e), elle s'est levée", "With être, the participle agrees: elle est partie, ils sont partis"],
    trap: {
      en: "« I have eaten » and « I ate » are both j'ai mangé. And the ~14 « house of être » verbs (aller, venir, partir, arriver…) use être.",
      fr: "« I have eaten » et « I ate » = j'ai mangé. Et les verbes de mouvement (aller, venir, partir, arriver…) prennent être.",
    },
    ex: ["J'**ai mangé** une pizza.", "Elle **est allée** au cinéma.", "Nous **avons fini**.", "Ils **sont partis** tôt."],
  },
  {
    id: "fr-imparfait", key: "imparfait", pos: "past", level: "intermediate",
    name: { fr: "L'imparfait", en: "Imperfect (imparfait)" }, short: "je parlais",
    use: {
      en: "Descriptions, habits and background in the past: « used to » or « was …ing ».",
      fr: "Les descriptions, les habitudes et le décor dans le passé.",
    },
    form: ["nous form of the present without -ons + -ais, -ais, -ait, -ions, -iez, -aient", "parler → nous parlons → je parlais", "Only être is irregular: j'étais"],
    trap: {
      en: "Passé composé = a single finished event. Imparfait = the background or a repeated habit: Il pleuvait (background) quand je suis sorti (event).",
      fr: "Passé composé = un événement. Imparfait = le décor ou l'habitude : Il pleuvait quand je suis sorti.",
    },
    ex: ["Quand j'**étais** petit, je **jouais** au foot.", "Il **faisait** beau.", "Nous **habitions** à Lyon.", "Elle **lisait** quand tu as appelé."],
  },
  {
    id: "fr-pqp", key: "pqp", pos: "past", level: "advanced",
    name: { fr: "Le plus-que-parfait", en: "Pluperfect (plus-que-parfait)" }, short: "j'avais parlé",
    use: {
      en: "The earlier of two past actions: « had done ».",
      fr: "L'action la plus ancienne de deux actions passées.",
    },
    form: ["avoir / être à l'imparfait + participe passé", "j'avais fini · elle était partie"],
    trap: {
      en: "Same avoir / être choice as the passé composé: elle était partie (not « elle avait partie »).",
      fr: "Même choix avoir / être qu'au passé composé : elle était partie.",
    },
    ex: ["Quand je suis arrivé, il **était** déjà **parti**.", "J'**avais oublié** mes clés.", "Nous **avions mangé** avant.", "Elle n'**avait** jamais **vu** la mer."],
  },
  {
    id: "fr-proche", key: "proche", pos: "future", level: "beginner",
    name: { fr: "Le futur proche", en: "Near future (futur proche)" }, short: "je vais parler",
    use: {
      en: "« going to »: plans and things about to happen. The easiest future.",
      fr: "Les projets et ce qui va bientôt arriver. Le futur le plus simple.",
    },
    form: ["aller (au présent) + infinitif", "je vais manger · nous allons partir"],
    trap: {
      en: "The second verb stays in the infinitive: je vais manger (not « je vais mange »).",
      fr: "Le 2e verbe reste à l'infinitif : je vais manger.",
    },
    ex: ["Je **vais étudier** ce soir.", "Il **va pleuvoir**.", "Nous **allons voyager** en été.", "Tu **vas venir** ?"],
  },
  {
    id: "fr-futur", key: "futur", pos: "future", level: "intermediate",
    name: { fr: "Le futur simple", en: "Future (futur simple)" }, short: "je parlerai",
    use: {
      en: "« will »: the future, predictions and promises.",
      fr: "Le futur, les prédictions et les promesses.",
    },
    form: ["infinitif + -ai, -as, -a, -ons, -ez, -ont : je parlerai", "-re verbs drop the e: prendre → je prendrai", "Irregular stems: être → ser-, avoir → aur-, aller → ir-, faire → fer-"],
    trap: {
      en: "After quand about the future, French uses the future: Quand je serai grand… (English: « when I am older »).",
      fr: "Après quand pour le futur → futur : Quand je serai grand…",
    },
    ex: ["Demain il **fera** beau.", "Je **serai** médecin.", "Nous **irons** à Rome.", "Tu **auras** 18 ans."],
  },
  {
    id: "fr-conditionnel", key: "conditionnel", pos: "off", level: "intermediate",
    name: { fr: "Le conditionnel", en: "Conditional (conditionnel)" }, short: "je parlerais",
    use: {
      en: "« would »: polite requests, wishes and imaginary situations (si + imparfait → conditionnel).",
      fr: "Les demandes polies, les souhaits et les situations imaginaires.",
    },
    form: ["future stem + imperfect endings: je parlerais", "Si + imparfait, conditionnel: Si j'avais de l'argent, je voyagerais."],
    trap: {
      en: "Never the conditional right after si: Si j'avais (not « si j'aurais »).",
      fr: "Jamais de conditionnel juste après si : Si j'avais…",
    },
    ex: ["Je **voudrais** un café.", "Tu **pourrais** m'aider ?", "Si j'étais riche, j'**achèterais** une maison.", "Nous **aimerions** venir."],
  },
  {
    id: "fr-subjonctif", key: "subjonctif", pos: "off", level: "advanced",
    name: { fr: "Le subjonctif", en: "Subjunctive (subjonctif)" }, short: "que je parle",
    use: {
      en: "After expressions of wish, need, feeling or doubt + que: il faut que, je veux que, bien que…",
      fr: "Après un souhait, une obligation, un sentiment ou un doute + que.",
    },
    form: ["ils form of the present without -ent + -e, -es, -e, -ions, -iez, -ent", "ils parlent → que je parle", "Very irregular: être (que je sois), avoir (que j'aie), aller, faire, pouvoir, savoir, vouloir"],
    trap: {
      en: "Same subject? Use the infinitive: Je veux partir. Different subject? que + subjunctive: Je veux que tu partes.",
      fr: "Même sujet → infinitif : Je veux partir. Sujet différent → que + subjonctif : Je veux que tu partes.",
    },
    ex: ["Il faut que tu **viennes**.", "Je veux qu'il **soit** heureux.", "Bien qu'elle **ait** froid…", "Je suis content que vous **puissiez** venir."],
  },
  {
    id: "fr-imperatif", key: "imperatif", pos: "off", level: "beginner",
    name: { fr: "L'impératif", en: "Imperative (impératif)" }, short: "parle ! · parlons !",
    use: {
      en: "Orders, instructions and advice. Three forms: tu, nous, vous.",
      fr: "Les ordres, les consignes et les conseils. Trois formes : tu, nous, vous.",
    },
    form: ["present without the subject: tu finis → Finis !", "-er verbs drop the -s in the tu form: tu parles → Parle !", "negative: Ne parle pas !"],
    trap: {
      en: "No pronoun: Mange ! (not « Tu mange ! »). And -er verbs lose the s: Écoute !",
      fr: "Pas de pronom : Mange ! Et les verbes en -er perdent le s : Écoute !",
    },
    ex: ["**Écoute** !", "**Allons**-y !", "**Faites** attention.", "**Sois** sage !"],
  },
];
