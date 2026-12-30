/* French course grammar, part 2: turns the lessons of french-grammar.js into the same kind of
 * lesson as the English course (rule, forms, trap, examples, questions) and adds more questions.
 *
 * MORE[level][lesson] = {
 *   why:  the reason shown after the gap questions of french-grammar.js
 *   wrong: { question number: "wrong,wrong,wrong" }   gaps answered by choosing (the others are typed)
 *   q:    "mc|sentence with ___|hint|answer|wrong,wrong,wrong|why"
 *         "spot|sentence with one *wrong* word|correction|why"
 *         "build|sentence to put back in order"
 * } */
(function () {
  "use strict";
  var MORE = {
    beginner: [
      {
        why: "Masculine: le / un. Feminine: la / une. Plural: les / des. Before a vowel or silent h: l'.",
        wrong: { 1: "La,Les,L'", 2: "un,des,la", 3: "les,un,une", 4: "le,les,l'", 5: "une,des,le", 6: "Le,La,Des", 7: "le,la,un", 8: "le,les,l'", 9: "une,des,la", 10: "le,la,un" },
        q: [
          "mc|Il y a ___ voiture devant la maison.|a|une|un,des,le|voiture is feminine → une.",
          "mc|J'aime ___ été.|summer|l'|le,la,les|été starts with a vowel → l'.",
          "mc|Ma mère achète ___ fleurs.|some|des|une,un,la|Plural, not specific → des.",
          "spot|C'est *un* bonne idée.|une|idée is feminine: une idée, la même idée.",
          "spot|*Le* table est dans la cuisine.|La|table is feminine → la table.",
          "spot|J'adore *des* chiens.|les|With aimer, adorer and détester, use le / la / les: you mean dogs in general.",
          "build|Le chat dort sur le canapé.",
          "build|Nous avons une petite maison.",
        ],
      },
      {
        why: "être: suis, es, est, sommes, êtes, sont. avoir: ai, as, a, avons, avez, ont.",
        q: [
          "mc|J'___ quinze ans.|age|ai|suis,as,a|Age uses avoir in French: j'ai quinze ans.",
          "mc|Elle ___ très contente.|to be|est|a,es,et|elle + être → est. (et means and.)",
          "mc|Nous ___ froid.|we're cold|avons|sommes,ont,avez|Feeling cold uses avoir: avoir froid.",
          "spot|Mon frère *est* douze ans.|a|Age uses avoir: il a douze ans.",
          "spot|Ils *ont* en vacances.|sont|To be on holiday → être en vacances: ils sont.",
          "spot|Tu *es* faim ?|as|To be hungry → avoir faim: tu as faim.",
          "build|Nous sommes dans le jardin.",
          "build|Ils ont une grande maison.",
        ],
      },
      {
        why: "Endings of -er verbs: -e, -es, -e, -ons, -ez, -ent.",
        q: [
          "mc|Mes parents ___ la télé.|regarder|regardent|regarde,regardes,regardons|ils → -ent (you don't hear it, but you write it).",
          "mc|On ___ au foot ?|jouer|joue|jouons,jouent,joues|on takes the same form as il / elle → joue.",
          "mc|___ les croissants.|I like|J'aime|Je aime,J'aimes,Je aimes|je becomes j' before a vowel, and the ending is -e.",
          "spot|Tu *parle* trop vite.|parles|tu → -es.",
          "spot|Nous *mangons* une pizza.|mangeons|Keep an e before -ons so the g stays soft: mangeons.",
          "spot|Vous *aimer* la musique ?|aimez|vous → -ez. aimer is the infinitive.",
          "build|Elle travaille dans un hôpital.",
          "build|Nous écoutons la radio.",
        ],
      },
      {
        why: "ne / n' goes before the verb and pas, jamais, plus or rien after it. un / une / des become de / d'.",
        wrong: { 1: "n',pas,de", 2: "ne,pas,d'", 3: "ne,de,un", 4: "un,des,le", 5: "rien,ne,de", 6: "plus,ne,de", 7: "rien,ne,de", 8: "de,des,les", 9: "ne,pas,d'", 10: "du,le,un" },
        q: [
          "mc|Il n'y a pas ___ lait.|any|de|du,le,un|After a negative, du becomes de.",
          "mc|Elle ___ a plus d'argent.|no more|n'|ne,pas,de|ne becomes n' before a vowel.",
          "spot|Je n'ai pas *une* voiture.|de|After a negative, une becomes de: pas de voiture.",
          "spot|Il *ne* habite pas ici.|n'|habite starts with a silent h → n'habite.",
          "spot|Il ne mange *pas rien* le matin.|rien|rien already means nothing, so pas goes away.",
          "build|Je ne comprends pas la question.",
          "build|Nous n'avons pas de chien.",
          "build|Il ne mange jamais de poisson.",
        ],
      },
      {
        why: "The adjective takes the gender and number of its noun: -e for feminine, -s for plural.",
        q: [
          "mc|Mon père a une voiture ___.|red|rouge|rougee,rouges,rougé|The adjective already ends in -e and the noun is singular → no change.",
          "mc|C'est un ___ livre.|good|bon|bonne,bons,bonnes|livre is masculine singular → bon.",
          "mc|J'ai acheté deux ___.|green skirts|jupes vertes|jupes vert,vertes jupes,jupe vertes|Feminine plural → vertes, and colours go after the noun.",
          "spot|C'est une *beau* ville.|belle|ville is feminine: beau → belle.",
          "spot|Mes sœurs sont *grands*.|grandes|Two girls: feminine plural → grandes.",
          "spot|Il a les yeux *bleu*.|bleus|les yeux is plural → bleus.",
          "build|C'est une très bonne idée.",
          "build|J'ai un petit chat noir.",
        ],
      },
      {
        why: "Look at the answer: a place → où, a time → quand, a reason → pourquoi, a person → qui, a number → combien.",
        wrong: { 1: "Quand,Qui,Pourquoi", 2: "Où,Quand,Combien", 3: "Quel,Quels,Comment", 4: "Où,Qui,Combien", 5: "Comment,Quel,Pourquoi", 6: "Où,Qui,Combien", 7: "Quel,Qui,Que", 8: "Où,Quand,Que", 9: "Quelle,Quels,Qui", 10: "Quel,Où,Quand" },
        q: [
          "mc|___ âge as-tu ?|which|Quel|Quelle,Quels,Comment|âge is masculine singular → quel.",
          "mc|___ coûte ce livre ? Dix euros.|a price|Combien|Comment,Quand,Quel|How much → combien.",
          "mc|___ ça va ? Bien, merci !|how|Comment|Combien,Où,Qui|How are you? → Comment ça va ?",
          "spot|*Quel* heure est-il ?|Quelle|heure is feminine → quelle.",
          "spot|*Est-ce tu* viens ce soir ?|Est-ce que tu|The question starter is est-ce que, in full.",
          "build|Est-ce que tu parles anglais ?",
          "build|Où est la gare ?",
          "build|Pourquoi est-ce que tu ris ?",
        ],
      },
      {
        why: "aller: vais, vas, va, allons, allez, vont. à + le = au, à + les = aux.",
        wrong: { 7: "à la,à le,aux", 8: "au,à les,à la", 9: "à la,au,aux" },
        q: [
          "mc|Je vais ___ boulangerie.|to the|à la|au,à l',aux|boulangerie is feminine → à la.",
          "mc|Tu ___ manger avec nous ?|aller|vas|va,vais,allez|tu → vas.",
          "mc|Je ___ sortir ce soir.|not going to|ne vais pas|vais ne pas,ne pas vais,pas vais|ne… pas goes around aller.",
          "spot|Nous allons *à le* restaurant.|au|à + le always becomes au.",
          "spot|Elle va *mange* une pomme.|manger|After aller, the verb stays in the infinitive.",
          "spot|Ils *va* au stade.|vont|ils → vont.",
          "build|Nous allons visiter Paris demain.",
          "build|Il va à la plage.",
        ],
      },
      {
        why: "The possessive agrees with the thing owned, not with the owner.",
        wrong: { 1: "ma,mes,ton", 2: "ton,ta,vos", 3: "son,ses,leur", 4: "nos,votre,nous", 5: "leur,ses,nos", 6: "Ma,Mes,Ton", 7: "vos,ton,tes", 8: "sa,ses,leurs", 9: "mon,ma,tes", 10: "leurs,ses,sa" },
        q: [
          "mc|Lucas aime ___ mère.|his|sa|son,ses,leur|mère is feminine → sa, even though Lucas is a boy.",
          "mc|Tu connais ___ amie Zoé ?|my|mon|ma,mes,me|amie is feminine but starts with a vowel → mon.",
          "mc|Où sont ___ chaussures ?|your, tu|tes|ton,ta,vos|chaussures is plural → tes.",
          "spot|Emma promène *sa* chien.|son|chien is masculine → son, even though Emma is a girl.",
          "spot|*Notre* enfants sont à l'école.|Nos|enfants is plural → nos.",
          "spot|J'aime *ma* école.|mon|école starts with a vowel → mon école.",
          "build|Ma sœur adore son chien.",
          "build|Leurs parents habitent à Lyon.",
        ],
      },
    ],
    intermediate: [
      {
        why: "avoir + past participle: -er → -é, -ir → -i, -re → -u, and the irregular ones to learn by heart.",
        q: [
          "mc|Nous ___ le musée hier.|visiter|avons visité|avons visiter,sommes visité,avez visité|nous → avons, and -er → -é.",
          "mc|Je ___ la réponse.|not find|n'ai pas trouvé|n'ai trouvé pas,ne pas ai trouvé,ai ne pas trouvé|ne… pas goes around avoir.",
          "mc|Elle a ___ un cadeau.|recevoir|reçu|recevé,reçoit,recevu|Irregular: recevoir → reçu.",
          "spot|J'ai *manger* trop vite.|mangé|After avoir you need the past participle: mangé.",
          "spot|Ils ont *prendu* le métro.|pris|prendre is irregular → pris.",
          "spot|Vous *est* fini ?|avez|finir takes avoir: vous avez fini.",
          "build|Nous avons mangé au restaurant.",
          "build|Je n'ai pas vu ce film.",
        ],
      },
      {
        why: "With être, the participle agrees with the subject: -e feminine, -s plural, -es feminine plural.",
        q: [
          "mc|Mes sœurs ___ hier soir.|partir|sont parties|ont parti,sont partis,sont partie|partir takes être; feminine plural → parties.",
          "mc|Mon père ___ à dix heures.|rentrer|est rentré|a rentré,est rentrée,est rentrer|rentrer takes être here; masculine → rentré.",
          "mc|Victor Hugo ___ en 1885.|mourir|est mort|a mort,est mouru,est morte|mourir → être + mort.",
          "spot|Elle *a* allée au marché.|est|aller takes être: elle est allée.",
          "spot|Julie est *venu* avec nous.|venue|Julie is a woman → venue.",
          "spot|Nous sommes *arrivé* en retard.|arrivés|nous is plural → arrivés.",
          "build|Elle est restée chez elle.",
          "build|Ils ne sont pas venus.",
        ],
      },
      {
        hints: { 7: "aller, in the past" },
        why: "Background, habit or an action in progress → imparfait. A single completed event → passé composé.",
        wrong: { 1: "ai été,suis,étaient", 2: "a fait,fait,faisais", 3: "a téléphoné,téléphones,es téléphoné", 4: "habitaient,habitons,habitez", 5: "ont regarder,sont regardé,regardent", 6: "est entrée,a entré,entre", 7: "a allé,allaient,allions", 8: "aviez eu,avez,étiez", 9: "s'éteignait,a éteint,s'est éteint", 10: "ont jouer,jouent,jouait" },
        q: [
          "mc|Quand j'étais au collège, je ___ le bus tous les jours.|prendre|prenais|ai pris,prends,pris|A habit in the past → imparfait.",
          "mc|Il pleuvait quand nous ___.|arriver, one event|sommes arrivés|arrivions,avons arrivé,arrivons|One event that happens against a background → passé composé.",
          "mc|Hier, j'___ mes clés.|perdre|ai perdu|perdais,perds,suis perdu|It happened once and it is over → passé composé.",
          "spot|Avant, je *suis* timide.|étais|How things used to be → imparfait: j'étais.",
          "spot|Pendant que je lisais, il *dorme*.|dormait|Two actions going on together → imparfait for both.",
          "build|Je dormais quand le téléphone a sonné.",
          "build|Il faisait très froid hier.",
          "build|Nous jouions souvent au parc.|Nous jouions au parc souvent.",
        ],
      },
      {
        why: "je me, tu te, il se, nous nous, vous vous, ils se. In the passé composé: être + agreement.",
        wrong: { 1: "te,se,m'", 2: "me,se,t'", 3: "se,m',lui", 4: "se,vous,me", 5: "se,nous,te", 6: "se,les,leur", 9: "me,te,s'" },
        q: [
          "mc|Mes parents ___ tard le dimanche.|se lever|se lèvent|se lève,lèvent,s'ont levés|ils → se lèvent.",
          "mc|Nous ___ hier soir.|s'amuser|nous sommes amusés|nous avons amusé,sommes amusés,nous amusons|Reflexive verbs take être, and the pronoun stays.",
          "mc|Comment ___-tu ?|s'appeler|t'appelles|te appelles,s'appelle,appelles|te becomes t' before a vowel.",
          "spot|Je *se* brosse les dents.|me|je → me.",
          "spot|Elle s'*a* couchée à minuit.|est|Reflexive verbs take être: elle s'est couchée.",
          "spot|Nous *se* reposons.|nous|nous → nous nous reposons.",
          "build|Je me lève à sept heures.",
          "build|Elle s'est couchée très tard.",
        ],
      },
      {
        why: "Direct object → le, la, l', les. à + person → lui, leur. The pronoun goes before the verb.",
        wrong: { 1: "la,lui,l'", 2: "la,le,lui", 3: "le,leur,la", 4: "le,leur,la", 5: "les,lui,la", 6: "vous,leur,me", 8: "me,se,la", 9: "le,les,lui", 10: "te,leur,nous" },
        q: [
          "mc|Tu connais mes cousins ? Oui, je ___ connais bien.|them|les|leur,lui,la|connaître quelqu'un: direct object → les.",
          "mc|Elle écrit à sa correspondante. Elle ___ écrit souvent.|to her|lui|la,leur,l'|écrire à quelqu'un → lui, for a man or a woman.",
          "mc|Ce film ? Je ___.|I have seen it|l'ai vu|ai le vu,ai vu le,le vu ai|The pronoun goes before avoir, and le becomes l'.",
          "spot|Je *la* téléphone tous les soirs.|lui|téléphoner à quelqu'un → lui.",
          "spot|Mes amis ? Je *leur* vois demain.|les|voir quelqu'un: direct object → les.",
          "spot|Ce livre, je *lui* adore.|l'|A thing, direct object → le, or l' before a vowel.",
          "build|Je lui parle tous les jours.",
          "build|Nous les invitons à la fête.",
        ],
      },
      {
        why: "Future stem + -ai, -as, -a, -ons, -ez, -ont.",
        hint: "future",
        q: [
          "mc|Demain, tu ___ le résultat.|savoir, future|sauras|savoiras,saura,sais|Irregular stem: saur- + -as.",
          "mc|Quand je ___ grand, je serai pilote.|être, future|serai|suis,sera,serais|After quand, French uses the future.",
          "mc|Ils ___ le train de midi.|prendre, future|prendront|prendreront,prendrons,prennent|-re verbs drop the -e: prendr- + -ont.",
          "spot|Nous *allerons* en Italie cet été.|irons|aller has an irregular stem: ir-.",
          "spot|Ils *serons* très contents.|seront|ils → -ont. nous → -ons.",
          "spot|Tu *venira* avec moi demain ?|viendras|venir → viendr-, and tu → -as.",
          "build|Nous partirons demain matin.",
          "build|Il fera beau ce week-end.",
        ],
      },
      {
        why: "du, de la, de l', des for 'some'. de / d' after a negative or a quantity. le, la, les after aimer, adorer, détester.",
        wrong: { 1: "de la,de,des", 2: "du,des,de l'", 3: "du,de la,de l'", 4: "de la,la,du", 5: "du,des,de la", 6: "des,du,de la", 7: "du,des,de la", 8: "du,de,la", 9: "de,de l',l'", 10: "du,des,de" },
        q: [
          "mc|Je voudrais une bouteille ___ eau.|of|d'|de l',de la,des|After a quantity → d' before a vowel.",
          "mc|Au petit déjeuner, je mange ___ pain.|some|du|de la,le,de|pain is masculine, unspecified amount → du.",
          "mc|Il y a trop ___ sucre dans ce café.|too much|de|du,le,des|After trop, assez, beaucoup → de.",
          "spot|J'ai beaucoup *des* amis.|d'|After beaucoup → de, or d' before a vowel.",
          "spot|Elle déteste *du* fromage.|le|After détester, use le / la / les.",
          "spot|Je ne bois pas *du* café.|de|After a negative, du becomes de.",
          "build|Je voudrais un kilo de pommes.",
          "build|Elle ne mange pas de viande.",
        ],
      },
      {
        why: "plus / moins / aussi… que. bon → meilleur, bien → mieux.",
        wrong: { 1: "meilleur,le plus,mieux", 2: "mieux,plus bon,le meilleur", 3: "meilleur,plus bien,la mieux", 4: "le moins,meilleur,mieux", 5: "plus,moins,autant", 6: "meilleur,mieux,plus bonne", 7: "aussi,mieux,meilleur", 8: "mieux,aussi,meilleur", 9: "aussi,plus,moins", 10: "meilleur,mieux,plus bons" },
        q: [
          "mc|Mon frère est plus âgé ___ moi.|than|que|de,comme,à|Comparisons use que.",
          "mc|C'est la fille ___ rapide de l'équipe.|the most|la plus|le plus,plus que,la mieux|Superlative, feminine → la plus.",
          "mc|Aujourd'hui, je me sens ___ qu'hier.|better|mieux|meilleur,plus bien,meilleure|With a verb (se sentir) → mieux.",
          "spot|Cette tarte est *plus bonne* que l'autre.|meilleure|Never plus bon: bon → meilleur, feminine meilleure.",
          "spot|Il est aussi grand *comme* toi.|que|as… as → aussi… que.",
          "spot|Elle chante *meilleur* que moi.|mieux|chanter is a verb → mieux.",
          "build|Ma sœur est plus petite que moi.",
          "build|C'est le meilleur film de l'année.",
        ],
      },
    ],
    advanced: [
      {
        why: "This expression is followed by the subjunctive.",
        q: [
          "mc|Il faut que je ___ maintenant.|partir|parte|pars,partirai,partais|il faut que → subjunctive: que je parte.",
          "mc|Je pense qu'il ___ raison.|avoir|a|ait,aie,avoir|penser que (not negative) states an opinion as a fact → indicative.",
          "mc|Nous voulons que tu ___ médecin.|devenir|deviennes|deviens,devenais,deviendras|vouloir que → subjunctive.",
          "spot|Il est important que vous *savez* la vérité.|sachiez|il est important que → subjunctive.",
          "spot|Je suis triste que tu ne *peux* pas venir.|puisses|An emotion + que → subjunctive.",
          "spot|Il faut qu'il *fait* ses devoirs.|fasse|il faut que → subjunctive: qu'il fasse.",
          "build|Il faut que nous partions maintenant.",
          "build|Je veux que tu viennes demain.",
        ],
      },
      {
        why: "si + present → future. si + imparfait → conditional. si + plus-que-parfait → past conditional.",
        accept: { 2: "irons,allons" },
        hints: { 4: "vouloir, polite", 6: "être", 10: "avoir" },
        q: [
          "mc|Si j'étais riche, je ___ le tour du monde.|faire|ferais|ferai,faisais,fais|si + imparfait → conditional.",
          "mc|Si tu ___ plus tôt, tu aurais vu le début.|arriver|étais arrivé|arrivais,serais arrivé,es arrivé|Past conditional in the other half → si + plus-que-parfait.",
          "mc|S'il pleut, nous ___ à la maison.|rester|resterons|resterions,restions,restera|si + present → future.",
          "spot|Si j'*aurais* le temps, je t'aiderais.|avais|Never a conditional right after si: si j'avais.",
          "spot|Si vous *viendrez* demain, on mangera ensemble.|venez|Never a future right after si: si vous venez.",
          "spot|À ta place, je *parlerai* au prof.|parlerais|Advice, imagined situation → conditional: -ais.",
          "build|Si j'avais su, je serais venu.",
          "build|Je voudrais un café et un croissant.",
        ],
      },
      {
        why: "Subject → qui. Object → que. de + noun → dont. Place or time → où. Preposition + thing → lequel.",
        wrong: { 1: "que,dont,où", 2: "qui,dont,où", 3: "que,qui,où", 4: "que,qui,dont", 5: "que,dont,lequel", 6: "qui,dont,où", 7: "que,qui,où", 8: "que,qui,dont", 9: "lequel,que,qui", 10: "que,dont,où" },
        q: [
          "mc|Les amis ___ j'ai invités arrivent à huit heures.|object|que|qui,dont,où|j'ai invité les amis: object → que.",
          "mc|La femme ___ le fils est médecin habite ici.|whose|dont|que,qui,où|le fils de la femme → dont.",
          "mc|Le stylo avec ___ j'écris est neuf.|which|lequel|laquelle,que,dont|Preposition + a masculine thing → lequel.",
          "spot|C'est la personne *que* m'a aidé.|qui|The person did the helping: subject → qui.",
          "spot|Voici le livre *que* j'ai besoin.|dont|avoir besoin de → dont.",
          "spot|L'année *que* je suis né, il a neigé.|où|A moment in time → où.",
          "build|Le film que j'ai vu était génial.",
          "build|C'est la ville où je suis né.",
        ],
      },
      {
        why: "à + place or thing → y. de + thing, or a quantity → en.",
        wrong: { 1: "en,lui,le", 2: "y,la,lui", 3: "y,les,leur", 4: "en,les,leur", 5: "y,le,lui", 6: "en,les,leur", 7: "y,les,leur", 8: "en,la,lui", 9: "y,le,lui", 10: "en,la,lui" },
        q: [
          "mc|Combien de frères as-tu ? J'___ ai trois.|of them|en|y,les,leur|A number without its noun → en.",
          "mc|Paris ? Oui, j'___ habite depuis dix ans.|there|y|en,la,lui|A place → y.",
          "mc|Des bananes ? Je n'___ mange jamais.|some|en|y,les,leur|des bananes → en.",
          "spot|Du café ? Non merci, je n'*y* bois pas.|en|du café: de + thing → en.",
          "spot|Le cinéma ? Nous *en* allons souvent.|y|aller à + place → y.",
          "spot|Des œufs ? J'*y* ai acheté six.|en|A number without its noun → en.",
          "build|J'en ai acheté deux hier.",
          "build|Nous y allons tous les étés.",
        ],
      },
      {
        why: "Earlier than another past action → plus-que-parfait. In reported speech: present → imparfait, past → plus-que-parfait, future → conditional.",
        wrong: { 1: "est déjà parti,avait déjà parti,partait déjà", 2: "soit,être,étaient", 3: "perd,perdait,aurait perdu", 4: "viendront,viennent,venir", 5: "ai beaucoup révisé,révise beaucoup,aurais beaucoup révisé", 6: "aimait,aimiez,aimer", 7: "étions déjà mangé,mangeons déjà,aurions déjà mangé", 8: "avait eu,ait,auraient", 9: "demain,le lendemain,aujourd'hui", 10: "rencontre,rencontrera,rencontrerait" },
        q: [
          "mc|« Je suis malade. » → Il a dit qu'il ___ malade.|être|était|soit,serait,étais|present → imparfait.",
          "mc|« Je t'appellerai. » → Elle a dit qu'elle m'___.|appeler|appellerait|appellerais,appelait,appelle|future → conditional.",
          "mc|Quand je suis arrivé, elle ___ partie.|already gone|était|est,avait,serait|partir takes être → était partie.",
          "spot|Il a dit qu'il *a* oublié son sac la veille.|avait|passé composé → plus-que-parfait in reported speech.",
          "spot|Elle m'a demandé si je *veux* un café.|voulais|present → imparfait: « Tu veux un café ? » → si je voulais.",
          "spot|Il y a dix ans, il a promis qu'il viendrait *demain*.|le lendemain|In a story about the past, demain becomes le lendemain.",
          "build|Elle a dit qu'elle était fatiguée.",
          "build|Ils avaient déjà mangé.",
        ],
      },
      {
        why: "être + past participle, which agrees with the subject; or on, se + verb, se faire + infinitive.",
        wrong: { 2: "de,pour,avec", 4: "Il,Je,Elles", 5: "est,s'est,le", 9: "se,est,les", 10: "sont,s'ont,les" },
        q: [
          "mc|Ce tableau ___ par Monet.|peindre, past|a été peint|a peint,est été peint,a été peinte|être in the passé composé + participle; tableau is masculine → peint.",
          "mc|Ça ne ___ pas !|it isn't done|se fait|fait,est fait se,se font|French prefers a reflexive verb here: ça ne se fait pas.",
          "mc|___ demandé de partir.|I was asked|On m'a|J'ai été,Je suis,On a|demander à quelqu'un can't become passive → on m'a demandé.",
          "spot|Les maisons ont été *construit* en 1900.|construites|Agrees with les maisons → construites.",
          "spot|Le gâteau a été mangé *de* mon frère.|par|The one who does it is introduced by par.",
          "spot|Elle s'est *faite* voler son sac.|fait|se faire + infinitive: fait never changes.",
          "build|On parle français ici.",
          "build|La lettre a été écrite par Marie.",
        ],
      },
      {
        why: "nous form of the present, minus -ons, plus -ant.",
        q: [
          "mc|Il s'est blessé en ___ au foot.|jouer|jouant|jouer,joué,jouait|en + present participle.",
          "mc|___ sa clé, elle a dû attendre dehors.|having lost|Ayant perdu|Perdant,Étant perdu,Avoir perdu|Something finished before → ayant + past participle.",
          "mc|On apprend en ___ des erreurs.|faire|faisant|fairant,faisons,fait|nous faisons → faisant.",
          "spot|Elle travaille en *écouter* de la musique.|écoutant|en is followed by the -ant form, never the infinitive.",
          "spot|*Avant* fini, il est parti.|Ayant|having finished → ayant fini.",
          "build|Il écoute la radio en conduisant.",
          "build|Elle est arrivée en courant.",
          "build|Ne parle pas en mangeant.",
        ],
      },
      {
        why: "bien que, pour que, avant que, à condition que, sans que, jusqu'à ce que → subjunctive. parce que → indicative. Same subject → infinitive.",
        wrong: { 7: "pour que,afin,parce que", 8: "que,à,pour" },
        q: [
          "mc|Je t'aide pour que tu ___ finir plus vite.|pouvoir|puisses|peux,pourras,pouvais|pour que → subjunctive.",
          "mc|Il est sorti ___ dire au revoir.|without|sans|sans que,sans de,avant|Same subject → sans + infinitive.",
          "mc|Je lis pendant que les enfants ___.|dormir|dorment|dorme,dormiez,dormissent|pendant que → indicative.",
          "spot|Bien qu'il *est* riche, il n'est pas heureux.|soit|bien que → subjunctive.",
          "spot|Il est resté parce qu'il *soit* fatigué.|était|parce que → indicative.",
          "spot|Prends ton manteau avant *que* sortir.|de|Same subject → avant de + infinitive.",
          "build|Bien qu'il pleuve, nous sortons.",
          "build|Je travaille dur pour réussir.",
        ],
      },
    ],
  };

  function convert(ex, more) {
    var bits = String(ex.introFr || "").split("|||EXAMPLES|||");
    var paras = bits[0].trim().split(/\n\n+/);
    ex.sub = ex.subtitle;
    // The first line is the rule; a list under it belongs with the forms.
    var first = paras[0].split("\n");
    ex.rule = first.shift();
    ex.trap = paras.length > 2 ? paras[paras.length - 1] : "";
    ex.form = first
      .concat(paras.slice(1, paras.length > 2 ? -1 : undefined))
      .join("\n")
      .split("\n")
      .map(function (l) { return l.replace(/^•\s*/, "").trim(); })
      .filter(Boolean);
    ex.ex = (bits[1] || "").trim().split("\n").filter(Boolean);
    var q = [];
    (ex.examples || []).forEach(function (line, i) {
      var m = /^\d+\)\s*(.*?)\s*->\s*(.+)$/.exec(line);
      if (!m) return;
      var n = i + 1;
      var hint = "";
      var text = m[1].replace(/___\s*\(([^)]*)\)/, function (all, h) {
        hint = h;
        return "___";
      });
      if (more.hints && more.hints[n]) hint = more.hints[n];
      else if (more.hint && hint) hint += ", " + more.hint;
      var answer = m[2].trim();
      if (more.wrong && more.wrong[n]) q.push(["mc", text, hint, answer, more.wrong[n].split(","), more.why, more.why]);
      else q.push(["type", text, hint, more.accept && more.accept[n] ? more.accept[n].split(",") : answer, more.why, more.why]);
    });
    (more.q || []).forEach(function (line) {
      var p = line.split("|");
      if (p[0] === "mc") q.push(["mc", p[1], p[2], p[3], p[4].split(","), p[5], p[5]]);
      else if (p[0] === "spot") q.push(["spot", p[1], p[2], p[3], p[3]]);
      else q.push(p[2] ? ["build", p[1], [p[2]]] : ["build", p[1]]);
    });
    ex.q = q;
  }

  var G = window.ANDRONICUS_FRENCH_GRAMMAR || {};
  Object.keys(MORE).forEach(function (level) {
    (G[level] || []).forEach(function (ex, i) {
      if (MORE[level][i]) convert(ex, MORE[level][i]);
    });
  });
})();
