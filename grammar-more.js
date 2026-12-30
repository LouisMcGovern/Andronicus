/* More exercises for every lesson and tense (same question format as grammar-en.js).
 * Each practice round draws from the whole pool, so coming back never means the same ten questions.
 *   LESSONS: lesson topic -> questions · TENSES: "tense id/level" -> questions */
(function () {
  var LESSONS = {
    "b-possessives": [
      ["mc", "My uncle is very proud of ___ garden.", "my uncle", "his", ["her", "its", "him"], "Mon oncle est un homme → his.", "My uncle is a man → his."],
      ["mc", "Do you like ___ new school?", "you", "your", ["you", "yours", "his"], "you → your devant un nom.", "you → your before a noun."],
      ["mc", "Lisa is on the phone with ___ father.", "Lisa", "her", ["his", "its", "she"], "C'est Lisa (une femme) qui a un père → her.", "It's Lisa's father → her."],
      ["type", "We painted ___ house last summer.", "we", "our", "we → our.", "we → our."],
      ["spot", "Tom and Anna love *his* dog.", "their", "Tom et Anna, deux personnes → their.", "Tom and Anna, two people → their."],
      ["build", "My grandmother forgot her glasses."],
    ],
    "b-articles": [
      ["mc", "I have ___ idea!", "", "an", ["a", "—", "some"], "idea commence par un son de voyelle → an.", "idea starts with a vowel sound → an."],
      ["mc", "Can you close ___ door, please?", "the one behind you", "the", ["a", "an", "—"], "Une porte précise → the.", "A specific door → the."],
      ["mc", "My brother is ___ student.", "", "a", ["an", "—", "the"], "student commence par une consonne → a.", "student starts with a consonant → a."],
      ["type", "She eats ___ egg every morning.", "", "an", "egg commence par un son de voyelle → an.", "egg starts with a vowel sound → an."],
      ["build", "There is an old church in the village."],
    ],
    "b-plurals": [
      ["mc", "We need three ___ for the party.", "knife", "knives", ["knifes", "knife", "knifies"], "-fe → -ves : knife → knives.", "-fe → -ves: knife → knives."],
      ["mc", "My ___ are cold.", "foot", "feet", ["foots", "feets", "foot"], "foot → feet (irrégulier).", "foot → feet (irregular)."],
      ["type", "Two ___ were waiting for the bus.", "woman", "women", "woman → women.", "woman → women."],
      ["type", "There are ten ___ in this story.", "baby", "babies", "Consonne + y → ies.", "Consonant + y → ies."],
      ["mc", "We ate two ___ of pizza.", "slice", "slices", ["slice", "slicies", "sliceses"], "Mot en -e → + s.", "Word ending in -e → + s."],
      ["build", "The children are playing with the mice."],
    ],
    "b-this-that": [
      ["mc", "___ is my friend Emma. (she is next to me)", "", "This", ["These", "Those", "They"], "Une personne près de moi → this.", "One person near me → this."],
      ["mc", "Who are ___ people on the other side of the street?", "far, several", "those", ["that", "this", "these"], "people est un pluriel, loin → those.", "people is plural, far → those."],
      ["mc", "Try one of ___ biscuits, I've just made them.", "near, several", "these", ["this", "that", "those"], "Plusieurs biscuits près de moi → these.", "Several biscuits near me → these."],
      ["spot", "Can you see *these* boat far away on the sea?", "that", "Un seul bateau, loin → that.", "One boat, far away → that."],
      ["build", "Are those your shoes under the bed?"],
    ],
    "b-there-is": [
      ["mc", "There ___ two bathrooms in our flat.", "", "are", ["is", "have", "has"], "Deux salles de bain → are.", "Two bathrooms → are."],
      ["mc", "There ___ any chairs left.", "negative", "aren't", ["isn't", "don't", "not"], "chairs est un pluriel → aren't.", "chairs is plural → aren't."],
      ["type", "___ there a swimming pool in the hotel?", "question", "Is", "Une seule piscine → Is there…?", "One pool → Is there…?"],
      ["spot", "There *is* many people on the beach.", "are", "many people est un pluriel → there are.", "many people is plural → there are."],
      ["build", "There is a spider in the bath."],
      ["build", "Is there any milk in the fridge?"],
    ],
    "b-prep-place": [
      ["mc", "The dog is hiding ___ the sofa, we can't see it.", "derrière", "behind", ["on", "between", "in front of"], "Derrière → behind.", "At the back of → behind."],
      ["mc", "My cousins live ___ London.", "", "in", ["at", "on", "to"], "Une ville → in.", "A city → in."],
      ["mc", "There's a bus stop ___ the school, just opposite the door.", "devant", "in front of", ["behind", "under", "between"], "Devant → in front of.", "Facing the school → in front of."],
      ["type", "I read a book ___ the bus this morning.", "", ["on"], "Dans un bus, un train, un avion → on.", "On a bus, a train, a plane → on."],
      ["build", "My phone is on the kitchen table."],
    ],
    "b-countable": [
      ["mc", "There are too ___ cars in the city.", "", "many", ["much", "any", "a little"], "Les voitures se comptent → many.", "Cars can be counted → many."],
      ["mc", "We don't have ___ bread left.", "negative", "any", ["some", "many", "a"], "Phrase négative → any.", "Negative sentence → any."],
      ["mc", "I have ___ good news!", "", "some", ["a", "many", "a few"], "news est indénombrable : pas de a.", "news is uncountable: no a."],
      ["spot", "She gave me two *informations* about the trip.", "pieces of information", "information ne prend jamais de -s.", "information never takes -s."],
      ["build", "How much time do we have?"],
    ],
    "b-questions": [
      ["mc", "___ much does this jacket cost?", "", "How", ["What", "Who", "Where"], "Pour un prix → How much.", "For a price → How much."],
      ["mc", "___ are you sad? — Because my cat is ill.", "", "Why", ["When", "Where", "Who"], "La réponse donne une raison → Why.", "The answer is a reason → Why."],
      ["mc", "Where ___ your parents work?", "", "do", ["does", "are", "is"], "your parents = they → do.", "your parents = they → do."],
      ["type", "What time ___ the shop open?", "", "does", "the shop = it → does.", "the shop = it → does."],
      ["spot", "Where *you live*?", "do you live", "Il manque do : Where do you live?", "do is missing: Where do you live?"],
      ["build", "How many languages do you speak?"],
    ],
    "b-object-pronouns": [
      ["mc", "This cake is delicious. Try ___!", "this cake", "it", ["him", "them", "its"], "Une chose → it.", "A thing → it."],
      ["mc", "My parents are at home. Let's phone ___.", "my parents", "them", ["they", "their", "him"], "Après phone, they → them.", "After phone, they → them."],
      ["type", "I'm lost. Can you help ___?", "I", "me", "Après help, I → me.", "After help, I → me."],
      ["type", "Where's Julie? This letter is for ___.", "Julie", "her", "Après for, she → her.", "After for, she → her."],
      ["build", "She gave us two tickets."],
    ],
    "b-frequency": [
      ["build", "My dad usually cooks on Sundays.", ["On Sundays my dad usually cooks."]],
      ["build", "They are always late."],
      ["mc", "He's very healthy, so he ___ eats sweets.", "presque jamais", "rarely", ["always", "often", "usually"], "Presque jamais → rarely.", "Almost never → rarely."],
      ["spot", "I *am never eating* breakfast.", "never eat", "Une habitude → présent simple : I never eat.", "A habit → present simple: I never eat."],
      ["spot", "My teacher *often is* tired on Fridays.", "is often", "Avec be, often se place après : is often.", "With be, often goes after: is often."],
    ],
    "i-relatives": [
      ["mc", "Do you remember the day ___ we first met?", "a time", "when", ["which", "where", "whose"], "Un moment → when.", "A time → when."],
      ["mc", "The woman ___ car was stolen called the police.", "her car", "whose", ["who", "which", "that"], "La voiture de la femme → whose.", "The woman's car → whose."],
      ["type", "This is the restaurant ___ my parents got married.", "a place", ["where"], "Un lieu où il se passe quelque chose → where.", "A place where something happens → where."],
      ["spot", "I like people *which* make me laugh.", "who", "Des personnes → who (ou that).", "People → who (or that)."],
      ["build", "The boy who sits next to me is Spanish."],
    ],
    "i-comparatives": [
      ["mc", "This exercise is ___ the last one.", "easy", "easier than", ["easier that", "more easy than", "the easiest"], "easy → easier + than.", "easy → easier + than."],
      ["mc", "It's ___ hotel in town: only 30 euros!", "cheap", "the cheapest", ["the most cheap", "cheaper", "the cheaper"], "Mot court → the + est.", "Short word → the + est."],
      ["type", "My cold is getting ___ every day.", "bad", ["worse"], "bad → worse.", "bad → worse."],
      ["type", "That was the ___ interesting lesson of the year.", "superlative", ["most", "least"], "Mot long → the most.", "Long word → the most."],
      ["spot", "She's *the more intelligent* girl I know.", "the most intelligent", "Superlatif d'un mot long → the most.", "Superlative of a long word → the most."],
      ["build", "Your bag is heavier than mine."],
    ],
    "i-ing-to": [
      ["mc", "He promised ___ me at the airport.", "meet", "to meet", ["meeting", "meet", "met"], "promise + to.", "promise + to."],
      ["mc", "Would you mind ___ the window?", "open", "opening", ["to open", "open", "opened"], "mind + -ing.", "mind + -ing."],
      ["mc", "Thank you for ___ me.", "help", "helping", ["to help", "help", "helped"], "Après une préposition (for) → -ing.", "After a preposition (for) → -ing."],
      ["type", "I can't stand ___ in queues.", "wait", ["waiting"], "can't stand + -ing.", "can't stand + -ing."],
      ["spot", "I hope *seeing* you soon.", "to see", "hope + to.", "hope + to."],
      ["build", "She's thinking about moving to Spain."],
    ],
    "i-too-enough": [
      ["mc", "You're driving ___! Slow down.", "", "too fast", ["fast enough", "enough fast", "too much fast"], "Un problème → too + adverbe.", "A problem → too + adverb."],
      ["mc", "There isn't ___ for everyone.", "", "enough cake", ["cake enough", "too cake", "enough of cake"], "enough + nom.", "enough + noun."],
      ["type", "She's too young ___ watch this film.", "", ["to"], "too + adjectif + to + verbe.", "too + adjective + to + verb."],
      ["spot", "I'm not *enough tall* to reach the shelf.", "tall enough", "enough se place après l'adjectif.", "enough goes after the adjective."],
      ["build", "He is not strong enough to lift it."],
      ["build", "We don't have enough chairs for everyone."],
    ],
    "i-prep-time": [
      ["mc", "I was born ___ 1998.", "", "in", ["on", "at", "since"], "Une année → in.", "A year → in."],
      ["mc", "Let's meet ___ Saturday morning.", "", "on", ["in", "at", "for"], "Un jour (même avec morning) → on.", "A day (even with morning) → on."],
      ["mc", "I don't like driving ___ night.", "", "at", ["in", "on", "during the"], "Expression fixe : at night.", "Fixed phrase: at night."],
      ["type", "They've been married ___ 2010.", "", ["since"], "Un point de départ → since.", "A starting point → since."],
      ["spot", "The concert is *in* Friday.", "on", "Un jour → on.", "A day → on."],
      ["build", "She has worked here for six months."],
    ],
    "i-reported": [
      ["mc", "« I don't like fish. » → He said he ___ like fish.", "", "didn't", ["doesn't", "don't", "wasn't"], "don't → didn't.", "don't → didn't."],
      ["mc", "She ___ that the shop was closed.", "", "said", ["told", "said me", "told to me"], "Pas de personne après → said.", "No person after it → said."],
      ["type", "« We are leaving. » → They said they ___ leaving.", "are", ["were"], "are → were.", "are → were."],
      ["spot", "Tom told *that* he was ill.", "me that", "tell a toujours une personne : told me that.", "tell always needs a person: told me that."],
      ["mc", "« Where do you live? » → He asked me where I ___.", "", "lived", ["do live", "did live", "live"], "Question rapportée : pas de do, et le verbe recule.", "Reported question: no do, and the verb goes back."],
    ],
    "i-linkers": [
      ["mc", "I love this jacket, ___ it's too expensive for me.", "contrast", "but", ["so", "because", "although"], "Opposition simple → but.", "Simple contrast → but."],
      ["mc", "We took a taxi ___ we were late.", "reason", "because", ["so", "although", "but"], "La raison → because.", "The reason → because."],
      ["mc", "___ the rain, the match went ahead.", "malgré", "Despite", ["Although", "However", "Because"], "Devant un nom → Despite. Although est suivi d'un sujet et d'un verbe.", "Before a noun → Despite. Although needs a subject and a verb."],
      ["spot", "Although he was tired, *but* he kept running.", "—", "Avec although, on n'ajoute pas but.", "With although, don't add but."],
      ["build", "Although it was late, nobody wanted to leave.", ["Nobody wanted to leave although it was late."]],
    ],
    "i-used-to": [
      ["mc", "There ___ a cinema here, but now it's a supermarket.", "", "used to be", ["use to be", "was used to be", "used be"], "Une situation passée → used to be.", "A past situation → used to be."],
      ["mc", "We ___ so many cars when I was a child.", "negative, see", "didn't use to see", ["didn't used to see", "don't use to see", "not used to see"], "Après didn't → use to.", "After didn't → use to."],
      ["type", "She ___ to have long hair, but she cut it.", "", ["used"], "Habitude passée → used to.", "Past state → used to."],
      ["spot", "Did you *used to* play here?", "use to", "Après did → use to, sans d.", "After did → use to, no d."],
      ["build", "Did you use to have a dog?"],
      ["build", "My father used to smoke."],
    ],
    "a-inversion": [
      ["mc", "Hardly ___ down when the phone rang.", "", "had I sat", ["I had sat", "I sat", "did I sat"], "Hardly en tête → had I sat.", "Hardly at the start → had I sat."],
      ["mc", "No sooner ___ home than it started to snow.", "", "had we got", ["we had got", "did we got", "we got"], "No sooner + had + sujet + participe … than.", "No sooner + had + subject + participle … than."],
      ["type", "Not until midnight ___ they finally arrive.", "", ["did"], "Not until… en tête → did they arrive.", "Not until… at the start → did they arrive."],
      ["spot", "Not only *he forgot* my birthday, but he forgot my name.", "did he forget", "Not only en tête → did he forget.", "Not only at the start → did he forget."],
      ["build", "Rarely do we get such good weather."],
      ["build", "Only then did I understand the problem."],
    ],
    "a-cleft": [
      ["mc", "___ really annoys me is the noise.", "", "What", ["That", "It", "Which"], "What + verbe + is…", "What + verb + is…"],
      ["mc", "It was my boss ___ gave me the idea.", "", "who", ["which", "what", "whom"], "It was + personne + who.", "It was + person + who."],
      ["type", "It wasn't ___ I got home that I noticed the scratch.", "avant que", ["until"], "It wasn't until… that…", "It wasn't until… that…"],
      ["spot", "*That* I want is a quiet weekend.", "What", "What I want is…", "What I want is…"],
      ["build", "What surprised me was the price."],
      ["build", "It was the last chapter that made me cry."],
    ],
    "a-hedging": [
      ["mc", "It is ___ that prices will fall next year.", "peu probable", "unlikely", ["impossible", "certain", "unlike"], "unlikely = peu probable (nuancé).", "unlikely = probably not (hedged)."],
      ["mc", "The change ___ be linked to the weather.", "pas sûr", "might", ["must", "is", "will"], "might = c'est possible.", "might = it is possible."],
      ["type", "Older people tend ___ sleep less.", "", ["to"], "tend + to + verbe.", "tend + to + verb."],
      ["spot", "There seems *being* a problem with the data.", "to be", "There seems to be…", "There seems to be…"],
      ["build", "This could be one of the main reasons."],
      ["build", "The results appear to confirm our theory."],
    ],
    "a-participle": [
      ["mc", "___ by the noise, the baby started to cry.", "it was frightened", "Frightened", ["Frightening", "Having frightened", "To frighten"], "Sens passif → participe passé.", "Passive meaning → past participle."],
      ["mc", "___ the film before, I knew the ending.", "I had seen it", "Having seen", ["Seen", "Seeing", "Having saw"], "Action d'avant → Having + participe.", "Earlier action → Having + participle."],
      ["type", "___ how to swim, he stayed on the beach.", "not know", ["Not knowing"], "Négatif → Not + -ing.", "Negative → Not + -ing."],
      ["spot", "*Opened* the door, she saw a fox in the kitchen.", "Opening", "C'est elle qui ouvre (sens actif) → Opening.", "She opens it (active meaning) → Opening."],
      ["build", "Feeling hungry, I made myself a sandwich."],
    ],
    "a-nondefining": [
      ["mc", "Galway, ___ I spent my childhood, is by the sea.", "", "where", ["which", "that", "who"], "J'y ai passé mon enfance : un lieu → where.", "I spent my childhood there: a place → where."],
      ["mc", "My cousin, ___ you met last year, is getting married.", "", "who", ["that", "which", "whose"], "Une personne entre virgules → who.", "A person between commas → who."],
      ["type", "The train was cancelled, ___ meant I missed the interview.", "toute l'idée", ["which"], "which reprend toute la phrase.", "which refers to the whole sentence."],
      ["spot", "Our teacher, *which* is from Cork, tells great stories.", "who", "Une personne → who.", "A person → who."],
      ["build", "My brother, who lives abroad, calls every Sunday."],
    ],
    "a-causative": [
      ["mc", "Where do you ___?", "your hair, cut", "have your hair cut", ["have cut your hair", "cut your hair by someone", "have your hair cutting"], "have + chose + participe passé.", "have + thing + past participle."],
      ["mc", "I must ___ before the trip.", "my passport, renew", "get my passport renewed", ["get renewed my passport", "get my passport renew", "get my passport renewing"], "get + chose + participe passé.", "get + thing + past participle."],
      ["type", "He's having a new kitchen ___.", "install", ["installed"], "Participe passé → installed.", "Past participle → installed."],
      ["spot", "She had *checked her eyes* by the optician.", "her eyes checked", "have + chose + participe : had her eyes checked.", "have + thing + participle: had her eyes checked."],
      ["build", "We had the locks changed yesterday.", ["Yesterday we had the locks changed."]],
    ],
    "a-reporting-passive": [
      ["mc", "It ___ that thousands of people were affected.", "people think", "is thought", ["thinks", "is thinking", "has thinking"], "It is thought that…", "It is thought that…"],
      ["mc", "The new stadium is expected ___ next spring.", "it will open", "to open", ["opening", "that it opens", "to have opened"], "is expected + to + verbe.", "is expected + to + verb."],
      ["type", "The castle is said to ___ haunted.", "it is haunted now", ["be"], "is said + to be.", "is said + to be."],
      ["spot", "It *says* that cats have nine lives.", "is said", "« On dit que » → It is said that.", "People say → It is said that."],
      ["build", "She is thought to have left the country."],
      ["build", "The minister is expected to resign tomorrow.", ["Tomorrow the minister is expected to resign."]],
    ],
    "a-wish": [
      ["mc", "I wish it ___ so far away.", "it is far away", "wasn't", ["isn't", "hadn't been", "wouldn't be"], "Présent → verbe au passé : wasn't (ou weren't).", "Present → past verb: wasn't (or weren't)."],
      ["mc", "If only you ___ me sooner!", "you didn't tell me", "had told", ["told", "would tell", "tell"], "Regret du passé → had + participe.", "Past regret → had + participle."],
      ["type", "I wish the neighbours ___ stop shouting.", "it annoys me", ["would"], "On veut que les autres changent → would.", "You want others to change → would."],
      ["spot", "She wishes she *has* a bigger flat.", "had", "Après wish → passé : had.", "After wish → past: had."],
      ["build", "I wish I had listened to my parents."],
      ["build", "If only we lived closer to the sea."],
    ],
  };

  var TENSES = {
    "present-simple/beginner": [
      ["type", "Cats ___ fish.", "love", ["love"], "cats = they → pas de -s.", "cats = they → no -s."],
      ["type", "He ___ his teeth twice a day.", "brush", ["brushes"], "-sh → + es.", "-sh → + es."],
      ["spot", "Water *boil* at 100 degrees.", "boils", "water = it → + s.", "water = it → + s."],
      ["build", "She doesn't eat meat."],
    ],
    "present-simple/intermediate": [
      ["type", "The plane ___ at six tomorrow morning.", "timetable, land", ["lands"], "Horaire officiel → présent simple.", "Official timetable → present simple."],
      ["mc", "He ___ what he's talking about.", "negative, know", "doesn't know", ["isn't knowing", "don't know", "not knows"], "know ne se met pas en -ing.", "know doesn't take -ing."],
      ["build", "How often do you see your cousins?"],
      ["spot", "What *means* this word?", "does this word mean", "Question → does + sujet + verbe.", "Question → does + subject + verb."],
    ],
    "present-continuous/beginner": [
      ["type", "Shh! I'm ___ on the phone.", "talk", ["talking"], "am + talk → talking.", "am + talk → talking."],
      ["mc", "Why ___? — I'm sad.", "you, cry", "are you crying", ["do you cry", "you are crying", "are you cry"], "Question → are you + -ing.", "Question → are you + -ing."],
      ["spot", "Look! The cat *climb* the tree.", "is climbing", "Look! → en ce moment → is + -ing.", "Look! → right now → is + -ing."],
      ["build", "My parents are watching a film."],
    ],
    "present-continuous/intermediate": [
      ["mc", "We ___ to Rome on Friday. The tickets are booked!", "fly", "are flying", ["flying", "flies", "will flying"], "Projet organisé → présent continu.", "Arranged plan → present continuous."],
      ["type", "I usually walk, but today I'm ___ the bus.", "take", ["taking"], "today (exception) → am taking.", "today (exception) → am taking."],
      ["spot", "I *am not believing* you.", "don't believe", "believe ne se met pas en -ing.", "believe doesn't take -ing."],
      ["build", "Prices are going up again."],
    ],
    "past-simple/beginner": [
      ["type", "I ___ a strange noise last night.", "hear", ["heard"], "hear → heard.", "hear → heard."],
      ["type", "We ___ pizza on Friday night.", "eat, past", ["ate"], "eat → ate.", "eat → ate."],
      ["mc", "What time ___ home last night?", "you, get", "did you get", ["did you got", "you got", "do you get"], "Question → did + sujet + base.", "Question → did + subject + base form."],
      ["build", "She didn't like the film."],
    ],
    "past-simple/intermediate": [
      ["type", "She ___ me French when I was ten.", "teach", ["taught"], "teach → taught.", "teach → taught."],
      ["type", "He ___ his leg in a skiing accident.", "break", ["broke"], "break → broke.", "break → broke."],
      ["spot", "Who *did break* the window?", "broke", "Who est le sujet : pas de did.", "Who is the subject: no did."],
      ["build", "I forgot to bring my umbrella."],
    ],
    "past-continuous/intermediate": [
      ["type", "I was ___ a bath when the lights went out.", "have", ["having"], "was + having.", "was + having."],
      ["mc", "It ___ when we left the house.", "snow", "was snowing", ["snowing", "were snowing", "is snowing"], "it → was + -ing.", "it → was + -ing."],
      ["spot", "I *was breaking* a glass while I was washing up.", "broke", "Action courte → prétérit.", "Short action → past simple."],
      ["build", "Who were you talking to?"],
    ],
    "present-perfect/intermediate": [
      ["type", "She has just ___ the house.", "leave", ["left"], "leave → left.", "leave → left."],
      ["mc", "I haven't finished ___.", "encore", "yet", ["already", "still", "ever"], "Phrase négative, « pas encore » → yet.", "Negative sentence → yet."],
      ["mc", "He has worked here ___ three years.", "", "for", ["since", "during", "from"], "Une durée → for.", "A length of time → for."],
      ["build", "Have you ever been to Scotland?"],
    ],
    "present-perfect/advanced": [
      ["type", "He's ___ his ankle, so he can't play.", "twist", ["twisted"], "Résultat visible maintenant → has twisted.", "Result you can see now → has twisted."],
      ["mc", "It's the first time I ___ snails.", "eat", "have eaten", ["eat", "am eating", "ate"], "It's the first time + present perfect.", "It's the first time + present perfect."],
      ["spot", "She *has gone* to Japan twice.", "has been", "Elle y est allée et elle est revenue → has been.", "She went and came back → has been."],
      ["build", "Nothing has changed since you left."],
    ],
    "present-perfect-continuous/advanced": [
      ["type", "How long have you been ___ for us?", "wait", ["waiting"], "have been + -ing.", "have been + -ing."],
      ["mc", "I ___ my keys for an hour, and I still can't find them.", "look for", "have been looking for", ["am looking for", "look for", "have looking for"], "Durée qui continue → have been + -ing.", "Duration still going on → have been + -ing."],
      ["spot", "I *have been knowing* her for years.", "have known", "know ne se met pas en -ing.", "know doesn't take -ing."],
      ["build", "It has been raining since this morning."],
    ],
    "past-perfect/intermediate": [
      ["type", "He was tired because he had ___ badly.", "sleep", ["slept"], "sleep → slept.", "sleep → slept."],
      ["type", "I realised I had ___ my wallet at home.", "leave", ["left"], "leave → left.", "leave → left."],
      ["mc", "The film ___ by the time we found our seats.", "start", "had started", ["has started", "had start", "starts"], "Avant un autre moment passé → had started.", "Before another past moment → had started."],
      ["build", "She had already seen the film."],
    ],
    "past-perfect-continuous/advanced": [
      ["type", "They had been ___ for hours before they saw the lights.", "walk", ["walking"], "had been + -ing.", "had been + -ing."],
      ["mc", "My hands were dirty because I ___.", "garden", "had been gardening", ["have been gardening", "am gardening", "had gardening"], "Cause passée qui a duré → had been + -ing.", "Earlier activity → had been + -ing."],
      ["build", "I had been thinking about it for weeks."],
      ["build", "He had been driving all night."],
    ],
    "going-to/beginner": [
      ["type", "We're ___ to visit Dublin in May.", "", ["going"], "be + going to.", "be + going to."],
      ["mc", "He ___ eat that! It's yesterday's fish.", "negative", "isn't going to", ["aren't going to", "not going to", "doesn't going to"], "he → isn't going to.", "he → isn't going to."],
      ["spot", "I'm going to *buying* a new phone.", "buy", "going to + forme de base.", "going to + base form."],
      ["build", "Are you going to invite Tom?"],
    ],
    "will/beginner": [
      ["type", "Don't worry, everything ___ be fine.", "", ["will"], "Prédiction → will.", "Prediction → will."],
      ["mc", "I'm cold. — ___ close the window for you.", "", "I'll", ["I'm", "I", "I'm going"], "Offre sur le moment → I'll.", "Offer on the spot → I'll."],
      ["spot", "I will *to call* you later.", "call", "will + forme de base, sans to.", "will + base form, no to."],
      ["build", "I think it will snow tonight.", ["Tonight I think it will snow."]],
    ],
    "future-continuous/advanced": [
      ["type", "At midnight we'll be ___ over the Atlantic.", "fly", ["flying"], "will be + -ing.", "will be + -ing."],
      ["mc", "I can't come at 3: I ___ my driving test.", "take", "will be taking", ["will have taken", "take", "will taking"], "En cours à 3 h → will be taking.", "In progress at 3 → will be taking."],
      ["build", "I'll be thinking of you tomorrow.", ["Tomorrow I'll be thinking of you."]],
      ["build", "What will you be doing this time next year?"],
    ],
    "future-perfect/advanced": [
      ["type", "By 2040 the population will have ___.", "double", ["doubled"], "will have + participe → doubled.", "will have + participle → doubled."],
      ["mc", "By the time you wake up, I ___.", "leave", "will have left", ["will leaving", "am leaving", "have left"], "Terminé avant un moment futur → will have left.", "Finished before a future moment → will have left."],
      ["build", "We will have finished by lunchtime."],
      ["build", "She will have forgotten all about it."],
    ],
    "conditionals/intermediate": [
      ["type", "If I ___ rich, I would travel the world.", "be", ["were", "was"], "Imaginaire → If I were (ou was).", "Imaginary → If I were (or was)."],
      ["mc", "What ___ if you found a wallet in the street?", "you, do", "would you do", ["will you do", "did you do", "you would do"], "Imaginaire → would you do.", "Imaginary → would you do."],
      ["spot", "If you *will see* Anna, tell her to call me.", "see", "Jamais will juste après if.", "Never will right after if."],
      ["build", "If we hurry, we will catch the train.", ["We will catch the train if we hurry."]],
    ],
    "conditionals/advanced": [
      ["type", "If I had ___ your number, I would have called.", "have", ["had"], "If + had + participe : had had.", "If + had + participle: had had."],
      ["mc", "If she hadn't missed her flight, she ___ here now.", "be", "would be", ["would have been", "will be", "had been"], "Mixte : passé → résultat maintenant.", "Mixed: past → result now."],
      ["mc", "___ I known, I would have helped.", "", "Had", ["If", "Have", "Did"], "Sans if, on inverse : Had I known…", "Without if, invert: Had I known…"],
      ["build", "I would have waited if you had asked.", ["If you had asked I would have waited."]],
    ],
    "modals/beginner": [
      ["type", "I'm sorry, I ___ come tonight. I'm working.", "impossible", ["can't", "cannot"], "Ce n'est pas possible → can't.", "Not possible → can't."],
      ["mc", "It's late. You ___ go to bed.", "conseil", "should", ["should to", "shoulds", "are"], "Un conseil → should + verbe.", "Advice → should + verb."],
      ["spot", "Can you *to* close the door?", "—", "Pas de to après can.", "No to after can."],
      ["build", "My brother can speak three languages."],
      ["build", "You must wear a helmet."],
    ],
    "modals/intermediate": [
      ["type", "You ___ see a doctor about that cough.", "conseil", ["should", "ought to"], "Un conseil → should.", "Advice → should."],
      ["mc", "She ___ work on Sundays. It's her day off.", "pas obligée", "doesn't have to", ["mustn't", "don't have to", "hasn't to"], "Pas obligée + she → doesn't have to.", "Not necessary + she → doesn't have to."],
      ["spot", "Yesterday I *must* work late.", "had to", "must n'a pas de passé → had to.", "must has no past → had to."],
      ["build", "You shouldn't believe everything you read."],
    ],
    "modals/advanced": [
      ["type", "You should have ___ me the truth.", "tell", ["told"], "should have + participe → told.", "should have + participle → told."],
      ["mc", "He isn't answering. He ___ asleep.", "presque sûr, maintenant", "must be", ["must have been", "should have been", "can't be"], "Déduction sur le présent → must be.", "Deduction about now → must be."],
      ["spot", "You *needn't to* bring anything.", "needn't", "needn't + verbe, sans to.", "needn't + verb, no to."],
      ["build", "They might have forgotten about us."],
    ],
    "imperative/beginner": [
      ["type", "___ careful! The floor is wet.", "be", ["Be"], "Impératif de be → Be.", "Imperative of be → Be."],
      ["mc", "___ be late for school!", "", "Don't", ["Not", "Doesn't", "You no"], "Négation → Don't + verbe.", "Negative → Don't + verb."],
      ["spot", "Let's *to eat* outside.", "eat", "Let's + verbe, sans to.", "Let's + verb, no to."],
      ["build", "Turn right at the traffic lights."],
    ],
    "passive/intermediate": [
      ["type", "Our car was ___ last night.", "steal", ["stolen"], "steal → stolen.", "steal → stolen."],
      ["mc", "French ___ in many countries.", "speak", "is spoken", ["is speaking", "speaks", "is spoke"], "On parle français → French is spoken.", "People speak French → French is spoken."],
      ["spot", "This picture was painted *from* Monet.", "by", "Celui qui fait l'action → by.", "The person who does it → by."],
      ["build", "Breakfast is served until ten."],
    ],
    "passive/advanced": [
      ["type", "The suspects are being ___ by the police.", "question", ["questioned"], "are being + participe.", "are being + participle."],
      ["mc", "He hates ___ what to do.", "someone tells him", "being told", ["to be tell", "be told", "being telling"], "hate + -ing, au passif → being told.", "hate + -ing, passive → being told."],
      ["spot", "The parcel *should delivered* by noon.", "should be delivered", "Modal + be + participe passé.", "Modal + be + past participle."],
      ["build", "The flight has been delayed by fog."],
    ],
  };
  var G = window.ANDRONICUS_GRAMMAR_EN || {};
  Object.keys(G).forEach(function (lvl) {
    G[lvl].forEach(function (lesson) {
      if (LESSONS[lesson.topic]) lesson.q = lesson.q.concat(LESSONS[lesson.topic]);
    });
  });
  (window.ANDRONICUS_TENSES_EN || []).forEach(function (tense) {
    Object.keys(tense.sets || {}).forEach(function (lvl) {
      var more = TENSES[tense.id + "/" + lvl];
      if (more) tense.sets[lvl] = tense.sets[lvl].concat(more);
    });
  });
})();
