"""Build the Deep Dive answer database (dive-data-en.js, dive-data-fr.js).

Each prompt: accepted answers ranked by how common they are (wordfreq Zipf), so obvious answers score
little and rare ones score big. English categories come from WordNet (+ curated lists); patterns from
the most common English words that WordNet knows. French lists are curated by hand.
Tiers (index): 0 Sardine 10 · 1 Show-off 15 · 2 Shoal 30 · 3 Rare pearl 60 · 4 Abyss 85 · 5 One in a million 100
"""
import json, re, collections, unicodedata
from nltk.corpus import wordnet as wn
from wordfreq import zipf_frequency, top_n_list
import pronouncing

BLOCK = set("""
ass arse bastard bitch bollocks crap cunt damn dick dildo fag faggot fuck fucker fucking hell homo nigga nigger
penis piss porn prick pussy rape rapist retard sex sexy shit slut tit tits twat vagina whore wank wanker boob boobs
bum butt negro nazi cock cocks condom orgasm erection semen sperm testicle testicles scrotum anus rectum breast breasts
nipple nipples gun guns heroin cocaine cannabis marijuana weed beer wine vodka whisky whiskey gin rum cider lager
champagne brandy cognac tequila liquor alcohol booze cocktail martini sherry port ale stout bourbon sake absinthe
kill murder suicide genocide torture abortion shite shitty bloody bugger sod crap crappy pissed horny nude naked bra pervert drug drugs
""".split())

def norm(w):
    return w.replace("_", " ").strip().lower()

def zf(w, lang="en"):
    parts = [x for x in re.split(r"[ ]+", w) if x]
    if len(parts) > 1:
        return min(zipf_frequency(x, lang) for x in parts) - 0.6
    return zipf_frequency(w, lang)

def L(text):
    """Comma-separated list (so phrases like "red panda" stay together)."""
    return [x.strip() for x in text.replace("\n", " ").split(",") if x.strip()]

def ranked(words, top=5.0, step=0.06):
    """A hand-ordered list (most common first) scored by its position."""
    return [(norm(w), top - i * step) for i, w in enumerate(words)]

# ---------------- common-word dictionary for pattern prompts (English) ----------------
EN_TOP = [w for w in top_n_list("en", 60000) if re.fullmatch(r"[a-z]{3,}", w)]
WN_COMMON = set()
for _s in wn.all_synsets():
    for _l in _s.lemmas():
        _n = _l.name()
        if _n.islower() and re.fullmatch(r"[a-z]+", _n):
            WN_COMMON.add(_n)
EN_DICT = [w for w in EN_TOP if w in WN_COMMON and w not in BLOCK]

def wn_category(roots, min_z=2.0, extra=(), exclude=(), max_n=400):
    """Core = the curated list (extra). Extras = single common words from WordNet whose 1st or 2nd
    sense is in the category, so they are accepted but never decide the tiers."""
    core = scored_list(extra)
    core_w = set(w for w, _ in core)
    found = {}
    roots_s = [wn.synset(r) for r in roots]
    for root in roots_s:
        for s in [root] + list(root.closure(lambda x: x.hyponyms() + x.instance_hyponyms())):
            for l in s.lemmas():
                w = l.name()
                if not re.fullmatch(r"[a-z]{3,}", w) or w in BLOCK or w in core_w:
                    continue
                ns = wn.synsets(w, pos=s.pos())
                if s not in ns or ns.index(s) > 1:
                    continue
                z = zf(w)
                if z >= min_z:
                    found[w] = z
    for r in roots_s:
        for l in r.lemmas():
            found.pop(norm(l.name()), None)
    for w in exclude:
        found.pop(norm(w), None)
    extras = sorted(found.items(), key=lambda kv: -kv[1])[:max_n]
    return (core, extras)

def scored_list(words, lang="en", boost=None):
    out = {}
    for w in words:
        w = norm(w)
        if not w or w in BLOCK:
            continue
        out[w] = zf(w, lang) + (boost or {}).get(w, 0)
    return sorted(out.items(), key=lambda kv: -kv[1])

def pattern(pred, min_z=2.6, words=None, lang="en", max_n=500):
    words = words if words is not None else EN_DICT
    items = [(w, zf(w, lang)) for w in words if pred(w)]
    items = [kv for kv in items if kv[1] >= min_z]
    items.sort(key=lambda kv: -kv[1])
    return items[:max_n]

def rhymes(word, min_z=1.9):
    rs = set(r for r in pronouncing.rhymes(word) if re.fullmatch(r"[a-z]+", r))
    return pattern(lambda w: w in rs and w != word, min_z=min_z)

# ---------------- irregular verbs from the site's own list ----------------
def site_irregulars():
    src = open("/home/claude/andronicus/irregular-verbs.js", encoding="utf-8").read()
    rows = re.findall(r'\[\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)"', src)
    return rows

def tiers(core, extras=(), clever=()):
    """Tier boundaries come from the clean core list (10% / 35% / 65% / 90% by frequency);
    extra accepted words fall into tiers by the same boundaries, never into the most common one."""
    clever = [norm(c) for c in clever]
    core = [(w, z) for w, z in core if w not in clever]
    zs = sorted([z for _, z in core], reverse=True)
    n = len(zs)
    def at(f):
        return zs[min(n - 1, max(0, int(round(n * f)) - 1))] if n else 0
    b0, b2, b3, b4 = at(0.10), at(0.35), at(0.65), at(0.90)
    t = [[], [c for c in clever if c], [], [], [], []]
    def place(w, z, is_core):
        if is_core and z >= b0:
            k = 0
        elif z >= b2:
            k = 2
        elif z >= b3:
            k = 3
        elif z >= b4:
            k = 4
        else:
            k = 5
        t[k].append(w)
    for w, z in core:
        place(w, z, True)
    seen = set(w for w, _ in core) | set(clever)
    for w, z in extras:
        if w not in seen:
            place(w, z, False)
    if not t[5] and t[4]:
        t[5] = t[4][-max(1, len(t[4]) // 4):]
        t[4] = t[4][: len(t[4]) - len(t[5])]
    return t

P = []
def add(level, pid, pack, en, fr, items, clever=(), kind=None, min_total=12):
    if isinstance(items, tuple):
        t = tiers(items[0], items[1], clever)
    else:
        t = tiers(items, (), clever)
    total = sum(len(x) for x in t)
    if total < min_total:
        print("SKIP (too few answers):", pid, total)
        return
    p = {"id": pid, "level": level, "pack": pack, "q": {"en": en, "fr": fr}, "t": t}
    if kind:
        p["kind"] = kind
    P.append(p)

# ======================= ENGLISH COURSE =======================
FARM = "cow pig sheep horse chicken hen rooster goat duck goose donkey turkey rabbit lamb calf bull ox llama alpaca mule pony piglet foal chick cat dog mouse rat sheepdog bee peacock buffalo yak quail pheasant ferret".split()
PETS = L("dog, cat, rabbit, hamster, goldfish, fish, parrot, guinea pig, mouse, rat, turtle, tortoise, snake, lizard, horse, pony, budgie, canary, ferret, gerbil, chinchilla, hedgehog, iguana, chameleon, spider, tarantula, frog, axolotl, duck, chicken, pig, goat, cockatiel, stick insect, hermit crab, bearded dragon")
JOBS = """teacher doctor nurse farmer police officer policeman firefighter chef cook baker butcher waiter waitress
driver pilot engineer lawyer dentist vet veterinarian mechanic plumber electrician builder carpenter painter artist
singer actor actress dancer musician writer journalist photographer scientist architect accountant banker
cashier shop assistant hairdresser barber postman cleaner gardener soldier sailor fisherman judge secretary
receptionist manager programmer designer librarian pharmacist surgeon psychologist physiotherapist optician
astronaut footballer athlete coach referee tailor jeweller jeweler locksmith miner lifeguard zookeeper
translator interpreter tour guide estate agent bus driver taxi driver lorry driver truck driver nanny
babysitter detective spy priest vicar monk nun politician president ambassador diplomat economist
geologist biologist chemist physicist mathematician historian archaeologist professor lecturer tutor
model influencer youtuber blogger editor publisher producer director cameraman comedian magician clown
plasterer roofer welder bricklayer surveyor paramedic midwife radiographer dietitian sommelier florist
""".split("\n")
JOBS = [w for line in JOBS for w in re.split(r"\s{1,}", line.strip()) if w]
# keep two-word jobs together
JOBS_2 = ["police officer", "shop assistant", "tour guide", "estate agent", "bus driver", "taxi driver", "lorry driver", "truck driver", "flight attendant", "web designer", "social worker", "personal trainer", "air hostess", "civil servant", "fashion designer", "graphic designer", "lab technician", "security guard", "head teacher", "travel agent"]
JOBS = [w for w in JOBS if w not in ("police", "officer", "shop", "assistant", "tour", "guide", "estate", "agent", "bus", "taxi", "lorry", "truck")] + JOBS_2
SUBJECTS = L("maths, math, mathematics, english, french, spanish, german, italian, irish, history, geography, science, biology, chemistry, physics, art, music, drama, pe, p.e., sport, religion, philosophy, economics, business, computing, ict, computer science, latin, greek, chinese, japanese, arabic, russian, portuguese, literature, technology, engineering, design, psychology, sociology, politics, law, medicine, accounting, statistics, astronomy, media studies, home economics, cooking, woodwork, physical education, religious education, civics, citizenship")
FAMILY = "mother mum mom father dad parent brother sister son daughter grandmother grandma granny nan grandfather grandpa granddad aunt uncle cousin nephew niece husband wife wife baby twin stepmother stepfather stepbrother stepsister half-brother half-sister godmother godfather grandson granddaughter great-grandmother great-grandfather mother-in-law father-in-law sister-in-law brother-in-law fiance fiancee partner sibling".split()
WEATHER = "sun sunny rain rainy snow snowy wind windy cloud cloudy fog foggy storm stormy thunder lightning hail ice icy frost frosty mist misty drizzle shower hot cold warm cool wet dry humid hurricane tornado rainbow breeze gale heatwave blizzard sleet monsoon typhoon cyclone drought flood sunshine overcast freezing boiling chilly mild thunderstorm".split()
COUNTRIES = """france spain italy germany ireland england scotland wales portugal belgium netherlands holland switzerland austria
poland greece sweden norway denmark finland iceland russia ukraine turkey china japan india pakistan bangladesh
korea vietnam thailand indonesia malaysia philippines singapore australia new zealand canada mexico brazil argentina
chile peru colombia venezuela cuba jamaica egypt morocco algeria tunisia nigeria kenya ethiopia ghana senegal
south africa cameroon mali madagascar israel lebanon syria iraq iran saudi arabia qatar jordan afghanistan nepal
mongolia kazakhstan croatia serbia hungary romania bulgaria czech republic slovakia slovenia luxembourg monaco malta
cyprus estonia latvia lithuania belarus georgia armenia uruguay paraguay bolivia ecuador panama costa rica
honduras guatemala haiti tanzania uganda rwanda zimbabwe zambia angola mozambique namibia botswana sudan libya somalia
ivory coast congo gabon niger chad burkina faso benin togo guinea liberia sierra leone gambia mauritania eritrea
sri lanka myanmar cambodia laos brunei taiwan north korea south korea fiji samoa tonga papua new guinea bhutan
maldives oman yemen kuwait bahrain united arab emirates uae andorra liechtenstein san marino vatican albania
kosovo montenegro bosnia macedonia moldova azerbaijan uzbekistan turkmenistan tajikistan kyrgyzstan usa america united states united kingdom uk britain great britain""".split("\n")
COUNTRIES_ONE = set()
for line in COUNTRIES:
    pass
COUNTRY_LIST = [c.strip() for c in re.split(r"\s{2,}|\n", " ".join(COUNTRIES)) if c.strip()]
MULTI = ["new zealand", "south africa", "saudi arabia", "czech republic", "costa rica", "ivory coast", "burkina faso", "sierra leone", "sri lanka", "north korea", "south korea", "papua new guinea", "united arab emirates", "san marino", "united states", "united kingdom", "great britain"]
words = " ".join(COUNTRIES).split()
skip = set(" ".join(MULTI).split())
COUNTRY_LIST = [w for w in words if w not in skip] + MULTI + ["korea", "guinea", "britain", "america"]
CAPITALS = "paris london madrid rome berlin dublin lisbon brussels amsterdam bern vienna warsaw athens stockholm oslo copenhagen helsinki reykjavik moscow kyiv kiev ankara beijing tokyo delhi new delhi islamabad dhaka seoul hanoi bangkok jakarta kuala lumpur manila canberra wellington ottawa mexico city brasilia buenos aires santiago lima bogota caracas havana cairo rabat algiers tunis abuja nairobi addis ababa accra dakar pretoria cape town jerusalem beirut damascus baghdad tehran riyadh doha amman kabul kathmandu prague budapest bucharest sofia zagreb belgrade bratislava ljubljana luxembourg valletta nicosia tallinn riga vilnius minsk tbilisi yerevan baku montevideo asuncion la paz quito panama city edinburgh cardiff belfast washington".split()
CAPITALS = [c for c in CAPITALS if c not in ("new", "delhi", "kuala", "lumpur", "mexico", "city", "buenos", "aires", "addis", "ababa", "cape", "town", "la", "paz", "panama")] + ["new delhi", "kuala lumpur", "mexico city", "buenos aires", "addis ababa", "cape town", "la paz", "panama city", "delhi"]
SHAPES = "circle square triangle rectangle oval star heart diamond pentagon hexagon octagon cube sphere cone cylinder pyramid crescent rhombus trapezium trapezoid parallelogram semicircle prism spiral cross arrow ellipse polygon heptagon decagon kite".split()
HOBBIES = "reading drawing painting singing dancing swimming cooking baking gardening fishing hiking cycling running skating skiing surfing photography knitting sewing chess gaming climbing camping travelling traveling writing football tennis basketball yoga karate judo boxing horse riding horseriding shopping collecting stamps origami pottery juggling skateboarding snowboarding sailing rowing diving archery fencing golf bowling birdwatching blogging podcasting acting music guitar piano woodwork embroidery calligraphy crossword puzzles sudoku magic".split()
HOBBIES = [h for h in HOBBIES if h not in ("horse", "riding", "collecting", "stamps")] + ["horse riding", "collecting stamps", "playing the piano", "playing football", "watching films", "listening to music", "video games"]
PERSONALITY = "kind nice friendly funny shy brave clever smart lazy rude polite generous selfish honest patient impatient calm confident creative curious bossy cheerful moody sensitive serious sociable talkative quiet loud grumpy helpful hard-working hardworking reliable loyal mean caring thoughtful modest arrogant ambitious stubborn easy-going easygoing outgoing jealous greedy gentle wise silly cheeky naughty proud humble optimistic pessimistic reserved sincere tolerant determined adventurous romantic sympathetic considerate charming witty bubbly diligent energetic enthusiastic organised organized messy tidy punctual independent responsible trustworthy cautious careless reckless naive cunning sly vain cowardly compassionate".split()
FEELINGS = "happy sad angry tired bored scared afraid frightened excited nervous worried surprised hungry thirsty sleepy lonely jealous proud embarrassed ashamed calm relaxed stressed upset disappointed confused annoyed furious grateful thankful hopeful anxious cheerful glad delighted thrilled shocked amazed curious guilty miserable homesick heartbroken terrified overjoyed content satisfied frustrated irritated exhausted uneasy ecstatic gloomy nostalgic envious".split()
BATHROOM = L("toilet, sink, bath, shower, towel, soap, shampoo, toothbrush, toothpaste, mirror, tap, comb, brush, hairbrush, hairdryer, razor, sponge, bath mat, bathtub, conditioner, deodorant, perfume, plunger, toilet paper, toilet roll, bin, cabinet, cupboard, basin, shower gel, floss, mouthwash, scales, tissues, lotion, cream, radiator, plug, bidet, shower curtain, towel rail, rubber duck, nail clippers, tweezers, cotton buds, bubble bath, hand wash")
SCHOOLBAG = L("pen, pencil, rubber, eraser, ruler, sharpener, notebook, book, textbook, exercise book, copybook, calculator, scissors, glue, glue stick, stapler, folder, diary, pencil case, highlighter, marker, crayon, compass, protractor, dictionary, laptop, tablet, lunchbox, lunch, water bottle, phone, keys, wallet, backpack, paper, sticky notes, paperclip, tipp-ex, correction pen, whiteboard pen, felt tips, timetable, planner, headphones, snack, homework, sandwich, apple, umbrella, tissues")
MAKE = "a cake a mistake a decision a noise a phone call a cup of tea a friend friends money a plan a promise a choice a wish a speech a list an effort a profit a difference a fuss a complaint an appointment an excuse an offer a suggestion progress peace sense room the bed breakfast dinner lunch coffee tea a film a joke a living a move a point a request a reservation a sound a change sure an exception an impression arrangements love war fun of trouble a mess a deal a note a comment a guess a habit".split("  ")
MAKE = ["cake", "mistake", "decision", "noise", "phone call", "cup of tea", "friends", "money", "plan", "promise", "choice", "wish", "speech", "list", "effort", "profit", "difference", "fuss", "complaint", "appointment", "excuse", "offer", "suggestion", "progress", "peace", "sense", "room", "bed", "breakfast", "dinner", "lunch", "coffee", "tea", "film", "joke", "living", "move", "point", "request", "reservation", "sound", "change", "sure", "exception", "impression", "arrangements", "love", "war", "fun", "mess", "deal", "note", "comment", "guess", "effort", "announcement", "contribution", "discovery", "enquiry", "inquiry", "statement", "visit", "trip", "journey", "comparison", "assumption", "recommendation", "fortune", "the most of", "an example", "a scene", "headway", "amends", "a toast", "a bet", "a face", "a drawing", "a copy", "a sandwich", "an omelette", "a salad", "pancakes", "soup", "a speech"]
DO = ["homework", "housework", "the dishes", "the washing", "the washing-up", "the shopping", "the cooking", "the cleaning", "the ironing", "exercise", "sport", "yoga", "karate", "your best", "business", "a favour", "a favor", "a job", "your job", "work", "research", "an exam", "a test", "a course", "a degree", "damage", "harm", "good", "nothing", "something", "everything", "the laundry", "the gardening", "the hoovering", "the vacuuming", "your hair", "your nails", "your make-up", "a project", "an experiment", "a puzzle", "a crossword", "the maths", "a presentation", "an interview", "a survey", "a quiz", "the accounts", "the paperwork", "a deal", "time", "military service", "a drawing", "the bed", "the dishes", "justice", "wonders", "battle", "an impression", "the honours", "a u-turn", "push-ups", "sit-ups", "a dance", "a painting", "a report", "a translation", "your teeth", "the windows", "the floor"]

def strip_article(w):
    return re.sub(r"^(a|an|the|your) ", "", w)

def uniq(seq):
    out = []
    for x in seq:
        if x not in out:
            out.append(x)
    return out

MAKE_ORDER = uniq(strip_article(norm(w)) for w in MAKE)
DO_ORDER = uniq(strip_article(norm(w)) for w in DO)

IRR = site_irregulars()
IRR_PAST = sorted(set(p.split("/")[0].strip() for _, p, _ in IRR) | set(x.strip() for _, p, _ in IRR for x in p.split("/")))
IRR_PP = sorted(set(x.strip() for _, _, pp in IRR for x in pp.split("/")))

PHRASAL_CORE = {
    "up": "give up get up wake up stand up pick up look up make up grow up turn up set up take up break up clean up tidy up hurry up shut up cheer up show up catch up end up fill up bring up come up hang up sit up speak up wash up warm up keep up blow up use up dress up save up mess up sum up back up beat up open up close up call up cut up fix up light up run up step up split up",
    "out": "find out go out get out work out come out run out take out look out check out figure out point out carry out hand out sort out turn out stand out eat out hang out fill out give out pass out break out work out drop out stay out keep out leave out try out wipe out sell out freak out chill out make out set out reach out rule out cross out cut out print out pull out put out sign out walk out",
    "off": "take off turn off get off put off switch off log off show off set off call off cut off drop off give off go off kick off lay off pay off pull off see off shut off tell off wear off write off back off cool off head off nod off rip off run off sell off show off sign off take off tip off finish off clear off doze off fight off",
}

def phrasal(part):
    found = {}
    for s in wn.all_synsets("v"):
        for l in s.lemmas():
            n = l.name()
            if n.endswith("_" + part) and n.count("_") == 1:
                verb = n.split("_")[0]
                if verb in BLOCK:
                    continue
                w = verb + " " + part
                z = zf(w)
                if z >= 1.8:
                    found[w] = max(found.get(w, 0), z)
    pairs = [" ".join(x) for x in zip(PHRASAL_CORE[part].split()[0::2], PHRASAL_CORE[part].split()[1::2])]
    seen_p = []
    for x in pairs:
        if x not in seen_p:
            seen_p.append(x)
    core = ranked(seen_p, 5.0, 0.05)
    core_w = set(w for w, _ in core)
    low = core[-1][1] if core else 3.0
    extras = [(w, min(z, low - 0.05)) for w, z in sorted(found.items(), key=lambda kv: -kv[1]) if w not in core_w]
    return (core, extras)

def syn_of(*synsets, extra=()):
    words = set(extra)
    for s in synsets:
        ss = wn.synset(s)
        for x in [ss] + ss.similar_tos() + ss.also_sees():
            for l in x.lemmas():
                words.add(norm(l.name()))
    return scored_list([w for w in words if " " not in w])

# ---------- BEGINNER ----------
B = "beginner"
add(B, "fruit", "food", "Name a fruit", "Nomme un fruit", wn_category(["edible_fruit.n.01", "berry.n.01"], 2.0, extra=["apple", "banana", "orange", "grape", "strawberry", "pear", "peach", "cherry", "lemon", "lime", "mango", "pineapple", "kiwi", "melon", "watermelon", "plum", "apricot", "raspberry", "blueberry", "coconut", "fig", "pomegranate", "papaya", "passion fruit", "dragon fruit", "lychee", "grapefruit", "nectarine", "clementine", "tangerine", "blackberry", "cranberry", "redcurrant", "blackcurrant", "gooseberry", "date", "avocado", "tomato", "guava", "persimmon", "quince", "kumquat", "durian", "jackfruit", "starfruit", "mandarin", "rhubarb", "olive", "mulberry", "elderberry"]), clever=["tomato", "avocado"])
add(B, "vegetable", "food", "Name a vegetable", "Nomme un légume", wn_category(["vegetable.n.01"], 2.2, extra=["carrot", "potato", "onion", "tomato", "lettuce", "cabbage", "broccoli", "cauliflower", "pea", "bean", "spinach", "cucumber", "pepper", "courgette", "zucchini", "aubergine", "eggplant", "garlic", "leek", "celery", "mushroom", "sweetcorn", "corn", "pumpkin", "radish", "beetroot", "asparagus", "artichoke", "kale", "turnip", "parsnip", "sweet potato", "squash", "chilli", "chili", "brussels sprout", "okra", "fennel", "shallot", "rocket", "watercress", "yam", "cassava"]), clever=["pumpkin", "mushroom"])
add(B, "colour", "world", "Name a colour", "Nomme une couleur", scored_list(["red", "blue", "green", "yellow", "black", "white", "orange", "purple", "pink", "brown", "grey", "gray", "gold", "silver", "beige", "navy", "turquoise", "violet", "lilac", "lavender", "maroon", "crimson", "scarlet", "teal", "cyan", "magenta", "indigo", "khaki", "cream", "ivory", "burgundy", "olive", "lime", "mint", "peach", "coral", "salmon", "mustard", "amber", "bronze", "copper", "charcoal", "tan", "aqua", "fuchsia", "emerald", "sapphire", "ruby", "jade", "ochre", "mauve", "plum", "chartreuse", "vermilion", "cerulean", "periwinkle", "taupe", "sepia", "rose", "cherry", "sky blue", "navy blue", "dark blue", "light blue", "light green", "dark green"]), clever=["turquoise", "magenta"])
add(B, "farm", "animals", "Name an animal you find on a farm", "Nomme un animal de la ferme", scored_list(FARM))
add(B, "pet", "animals", "Name an animal people keep as a pet", "Nomme un animal de compagnie", scored_list(PETS))
add(B, "bird", "animals", "Name a bird", "Nomme un oiseau", wn_category(["bird.n.01"], 2.4, extra=["robin", "sparrow", "pigeon", "eagle", "owl", "parrot", "penguin", "swan", "duck", "goose", "chicken", "crow", "seagull", "gull", "flamingo", "ostrich", "peacock", "blackbird", "magpie", "pelican", "woodpecker", "hummingbird", "toucan", "vulture", "hawk", "falcon", "heron", "stork", "kingfisher", "puffin", "budgie", "canary", "wren", "finch", "starling", "dove", "turkey", "emu", "kiwi", "albatross", "raven", "jay", "lark", "nightingale", "swallow", "cuckoo", "pheasant", "quail", "cockatoo"]), clever=["penguin", "ostrich"])
add(B, "clothes", "home", "Name an item of clothing", "Nomme un vêtement", wn_category(["garment.n.01", "footwear.n.02", "headdress.n.01", "clothing.n.01"], 2.4, extra=["shirt", "t-shirt", "jumper", "sweater", "jeans", "trousers", "pants", "skirt", "dress", "coat", "jacket", "hat", "cap", "scarf", "gloves", "socks", "shoes", "boots", "trainers", "sneakers", "sandals", "shorts", "pyjamas", "hoodie", "blouse", "tie", "belt", "suit", "uniform", "swimsuit", "bikini", "leggings", "tights", "vest", "cardigan", "raincoat", "slippers", "beanie", "mittens", "dungarees", "overalls", "poncho", "kimono", "sari", "tracksuit", "waistcoat", "tuxedo", "apron", "bow tie"]))
add(B, "body", "people", "Name a part of the body", "Nomme une partie du corps", wn_category(["external_body_part.n.01", "body_part.n.01"], 2.9, exclude=["lien", "germ", "backside", "member", "part", "organ", "structure", "process", "area", "system", "tissue", "region", "bottom", "behind"], extra=["head", "hand", "foot", "arm", "leg", "eye", "ear", "nose", "mouth", "finger", "toe", "knee", "elbow", "shoulder", "neck", "back", "stomach", "tummy", "hair", "face", "chin", "cheek", "lip", "tongue", "tooth", "teeth", "heart", "brain", "lungs", "liver", "kidney", "skin", "bone", "thumb", "wrist", "ankle", "heel", "hip", "waist", "chest", "forehead", "eyebrow", "eyelash", "nail", "fingernail", "palm", "jaw", "throat", "spine", "rib", "skull", "muscle", "knuckle", "shin", "thigh", "calf", "belly button", "navel", "earlobe", "nostril", "eyelid", "armpit", "gums", "pupil", "iris"]), clever=["eyelash", "elbow"])
add(B, "furniture", "home", "Name a piece of furniture", "Nomme un meuble", wn_category(["furniture.n.01"], 2.2, extra=["chair", "table", "bed", "sofa", "couch", "desk", "wardrobe", "shelf", "bookcase", "cupboard", "drawer", "stool", "armchair", "bench", "dresser", "chest of drawers", "bedside table", "coffee table", "cabinet", "sideboard", "bunk bed", "cot", "crib", "futon", "ottoman", "rocking chair", "dining table", "footstool", "hammock", "dressing table", "highchair", "recliner", "mattress", "beanbag"]))
add(B, "room", "home", "Name a room in a house", "Nomme une pièce de la maison", scored_list(["kitchen", "bedroom", "bathroom", "living room", "sitting room", "lounge", "dining room", "toilet", "hall", "hallway", "garage", "attic", "loft", "cellar", "basement", "office", "study", "playroom", "utility room", "laundry room", "conservatory", "porch", "landing", "spare room", "guest room", "nursery", "pantry", "larder", "shower room", "en suite", "games room", "library", "gym", "cloakroom", "wine cellar", "boot room", "sunroom", "den", "box room", "music room", "walk-in wardrobe", "veranda", "balcony"]))
add(B, "drink", "food", "Name a drink (no alcohol!)", "Nomme une boisson (sans alcool !)", scored_list(["water", "milk", "tea", "coffee", "juice", "orange juice", "apple juice", "lemonade", "coke", "cola", "hot chocolate", "cocoa", "smoothie", "milkshake", "soda", "fizzy water", "sparkling water", "iced tea", "squash", "cordial", "green tea", "herbal tea", "latte", "cappuccino", "espresso", "mocha", "americano", "energy drink", "sports drink", "ginger ale", "root beer", "kombucha", "coconut water", "chai", "matcha", "bubble tea", "lassi", "oat milk", "almond milk", "soy milk", "tonic water", "grape juice", "tomato juice", "pineapple juice", "cranberry juice", "slush", "frappe", "yoghurt drink"]))
add(B, "transport", "world", "Name a way to travel", "Nomme un moyen de transport", scored_list(["car", "bus", "train", "plane", "aeroplane", "airplane", "bike", "bicycle", "boat", "ship", "taxi", "tram", "underground", "subway", "metro", "tube", "motorbike", "motorcycle", "scooter", "lorry", "truck", "van", "coach", "ferry", "helicopter", "walking", "on foot", "horse", "skateboard", "rollerblades", "canoe", "kayak", "yacht", "hot air balloon", "rocket", "cable car", "gondola", "submarine", "jet", "jet ski", "hovercraft", "camel", "sleigh", "sledge", "caravan", "campervan", "tractor", "rickshaw", "tuk-tuk", "segway", "unicycle", "monorail", "zip line", "glider", "airship", "space shuttle", "limousine"]))
add(B, "sport", "people", "Name a sport", "Nomme un sport", wn_category(["sport.n.01", "athletic_game.n.01", "contact_sport.n.01"], 2.4, extra=["football", "soccer", "rugby", "tennis", "basketball", "golf", "swimming", "running", "cycling", "hockey", "cricket", "volleyball", "baseball", "boxing", "badminton", "table tennis", "skiing", "snowboarding", "surfing", "sailing", "rowing", "athletics", "gymnastics", "judo", "karate", "taekwondo", "fencing", "archery", "climbing", "horse riding", "skateboarding", "hurling", "gaelic football", "handball", "water polo", "netball", "squash", "darts", "snooker", "bowling", "diving", "triathlon", "marathon", "wrestling", "lacrosse", "polo", "curling", "ice skating", "kickboxing", "cross country", "canoeing", "kayaking", "camogie"]), clever=["curling", "hurling"])
add(B, "family", "people", "Name a member of the family", "Nomme un membre de la famille", scored_list(FAMILY))
add(B, "weather", "world", "Name a weather word", "Nomme un mot de la météo", scored_list(WEATHER))
add(B, "country", "world", "Name a country", "Nomme un pays", scored_list(COUNTRY_LIST), clever=["vatican", "monaco"])
add(B, "job", "people", "Name a job", "Nomme un métier", scored_list(JOBS))
add(B, "subject", "school", "Name a school subject", "Nomme une matière scolaire", scored_list(SUBJECTS))
add(B, "schoolbag", "school", "Name something in your school bag", "Nomme quelque chose dans ton cartable", scored_list(SCHOOLBAG))
add(B, "kitchen", "home", "Name something you find in a kitchen", "Nomme un objet de la cuisine", wn_category(["kitchen_utensil.n.01", "cooking_utensil.n.01", "kitchen_appliance.n.01", "tableware.n.01", "cutlery.n.02"], 2.4, extra=["fridge", "oven", "cooker", "microwave", "kettle", "toaster", "sink", "dishwasher", "freezer", "knife", "fork", "spoon", "plate", "bowl", "cup", "mug", "glass", "pan", "saucepan", "frying pan", "pot", "teapot", "blender", "whisk", "spatula", "ladle", "grater", "colander", "sieve", "chopping board", "rolling pin", "tin opener", "can opener", "corkscrew", "oven glove", "tea towel", "apron", "scales", "jug", "tray", "bin", "cupboard", "table", "chair", "worktop", "counter", "tap", "napkin", "food processor", "coffee machine", "peeler", "tongs", "wok", "baking tray", "casserole dish"]))
add(B, "shape", "school", "Name a shape", "Nomme une forme géométrique", scored_list(SHAPES))
add(B, "hobby", "people", "Name a hobby", "Nomme un loisir", scored_list(HOBBIES))
add(B, "dessert", "food", "Name a dessert or sweet treat", "Nomme un dessert ou une sucrerie", wn_category(["dessert.n.01", "cake.n.03", "cookie.n.01", "candy.n.01", "frozen_dessert.n.01", "pudding.n.01"], 2.2, extra=["cake", "ice cream", "chocolate", "biscuit", "cookie", "pie", "apple pie", "cheesecake", "brownie", "muffin", "cupcake", "doughnut", "donut", "pancake", "crepe", "waffle", "trifle", "custard", "jelly", "mousse", "tiramisu", "pudding", "sweets", "candy", "lollipop", "macaron", "eclair", "croissant", "scone", "flapjack", "fudge", "toffee", "meringue", "pavlova", "crumble", "sorbet", "yoghurt", "fruit salad", "banoffee pie", "sticky toffee pudding", "rice pudding", "creme brulee", "profiteroles", "baklava", "churros", "gelato", "milkshake", "marshmallow", "candy floss", "popcorn"]))
add(B, "insect", "animals", "Name an insect or a creepy-crawly", "Nomme un insecte ou une petite bête", wn_category(["insect.n.01", "arachnid.n.01"], 2.2, extra=["ant", "bee", "fly", "butterfly", "spider", "ladybird", "ladybug", "wasp", "mosquito", "beetle", "worm", "snail", "slug", "caterpillar", "grasshopper", "cricket", "dragonfly", "moth", "flea", "cockroach", "termite", "centipede", "millipede", "scorpion", "tick", "louse", "lice", "earwig", "firefly", "stick insect", "praying mantis", "bumblebee", "hornet", "woodlouse", "aphid", "gnat", "midge", "cicada", "locust", "silkworm", "glow-worm"]))
add(B, "rhyme-cat", "words", "Name a word that rhymes with CAT", "Nomme un mot qui rime avec CAT", rhymes("cat"))
add(B, "rhyme-day", "words", "Name a word that rhymes with DAY", "Nomme un mot qui rime avec DAY", rhymes("day"))
add(B, "rhyme-go", "words", "Name a word that rhymes with GO", "Nomme un mot qui rime avec GO", rhymes("go"))
add(B, "start-sh", "words", "Name a word that starts with SH", "Nomme un mot qui commence par SH", pattern(lambda w: w.startswith("sh") and len(w) >= 4, 3.0))
add(B, "start-ch", "words", "Name a word that starts with CH", "Nomme un mot qui commence par CH", pattern(lambda w: w.startswith("ch") and len(w) >= 4, 3.0))
add(B, "sea", "animals", "Name an animal that lives in the sea", "Nomme un animal qui vit dans la mer", scored_list(["fish", "shark", "whale", "dolphin", "octopus", "crab", "lobster", "jellyfish", "starfish", "seal", "sea lion", "walrus", "squid", "turtle", "sea turtle", "seahorse", "clownfish", "tuna", "salmon", "cod", "sardine", "mackerel", "eel", "stingray", "ray", "shrimp", "prawn", "oyster", "mussel", "clam", "scallop", "coral", "sea urchin", "orca", "killer whale", "blue whale", "humpback whale", "narwhal", "manatee", "dugong", "pufferfish", "swordfish", "barracuda", "anglerfish", "plankton", "krill", "sponge", "anemone", "sea anemone", "cuttlefish", "manta ray", "hammerhead", "great white shark", "otter", "sea otter", "penguin", "beluga", "sea cucumber", "nautilus", "plaice", "sole", "herring", "anchovy", "haddock", "sea snake"]), clever=["krill", "narwhal"])

# ---------- INTERMEDIATE ----------
I = "intermediate"
add(I, "mammal", "animals", "Name a wild mammal", "Nomme un mammifère sauvage", wn_category(["placental.n.01", "marsupial.n.01", "monotreme.n.01"], 2.8, exclude=["man", "person", "human", "people", "cattle", "dog", "cat", "cow", "pig", "sheep", "horse", "goat", "pet", "stock", "livestock", "mount", "bitch", "stud", "mare", "ram", "ewe", "colt", "pup", "kitten", "puppy", "calf", "steer", "heifer", "boar"], extra=L("lion, tiger, elephant, giraffe, zebra, monkey, bear, wolf, fox, deer, rabbit, hare, squirrel, hedgehog, badger, otter, beaver, kangaroo, koala, panda, gorilla, chimpanzee, orangutan, hippo, hippopotamus, rhino, rhinoceros, leopard, cheetah, jaguar, puma, cougar, lynx, hyena, camel, buffalo, bison, moose, elk, reindeer, caribou, seal, walrus, whale, dolphin, bat, mole, shrew, vole, mouse, rat, raccoon, skunk, sloth, armadillo, anteater, platypus, pangolin, meerkat, mongoose, lemur, baboon, gibbon, wombat, wallaby, antelope, gazelle, impala, wildebeest, okapi, tapir, warthog, porcupine, weasel, stoat, ferret, mink, polar bear, grizzly bear, brown bear, snow leopard, red panda, manatee, orca")), clever=["platypus", "pangolin"])
add(I, "tree", "world", "Name a tree", "Nomme un arbre", wn_category(["tree.n.01"], 2.4, extra=["oak", "pine", "birch", "willow", "maple", "palm", "elm", "ash", "beech", "cedar", "fir", "spruce", "yew", "holly", "chestnut", "apple tree", "cherry tree", "olive tree", "eucalyptus", "redwood", "sequoia", "baobab", "sycamore", "poplar", "larch", "cypress", "magnolia", "bamboo", "lime tree", "hawthorn", "rowan", "alder", "hazel", "banyan", "mahogany", "teak", "ebony", "acacia", "juniper", "monkey puzzle", "christmas tree"]))
add(I, "flower", "world", "Name a flower", "Nomme une fleur", wn_category(["flower.n.01"], 2.3, extra=["rose", "tulip", "daisy", "sunflower", "lily", "daffodil", "orchid", "poppy", "lavender", "violet", "iris", "carnation", "dandelion", "bluebell", "buttercup", "snowdrop", "primrose", "lotus", "jasmine", "hibiscus", "marigold", "peony", "hydrangea", "geranium", "petunia", "pansy", "crocus", "chrysanthemum", "magnolia", "lilac", "forget-me-not", "foxglove", "cornflower", "heather", "begonia", "dahlia", "gardenia", "camellia", "freesia", "honeysuckle", "sweet pea", "wisteria", "azalea", "rhododendron"]))
add(I, "instrument", "people", "Name a musical instrument", "Nomme un instrument de musique", wn_category(["musical_instrument.n.01"], 2.3, extra=["piano", "guitar", "violin", "drums", "flute", "trumpet", "saxophone", "cello", "clarinet", "harp", "bass", "keyboard", "recorder", "ukulele", "banjo", "accordion", "harmonica", "trombone", "tuba", "oboe", "bassoon", "viola", "double bass", "xylophone", "triangle", "tambourine", "bagpipes", "tin whistle", "bodhran", "organ", "synthesiser", "synthesizer", "french horn", "mandolin", "sitar", "didgeridoo", "maracas", "castanets", "cymbals", "bongos", "harpsichord", "glockenspiel", "panpipes", "kazoo", "lute"]), clever=["triangle", "kazoo"])
add(I, "building", "world", "Name a type of building", "Nomme un type de bâtiment", wn_category(["building.n.01"], 2.6, extra=["house", "school", "hospital", "church", "museum", "library", "hotel", "castle", "cinema", "theatre", "bank", "supermarket", "factory", "office", "skyscraper", "stadium", "airport", "station", "mosque", "temple", "synagogue", "cathedral", "palace", "prison", "police station", "fire station", "post office", "university", "flat", "apartment", "cottage", "bungalow", "farmhouse", "barn", "lighthouse", "tower", "warehouse", "garage", "gym", "pharmacy", "restaurant", "cafe", "pub", "town hall", "courthouse", "embassy", "mansion", "villa", "igloo", "hut", "tent", "windmill", "observatory", "greenhouse", "shed"]))
add(I, "shop", "world", "Name a kind of shop", "Nomme un type de magasin", scored_list(["supermarket", "bakery", "butcher's", "butcher", "chemist", "pharmacy", "bookshop", "newsagent", "greengrocer", "florist", "jeweller's", "jeweller", "toy shop", "clothes shop", "shoe shop", "sports shop", "music shop", "post office", "hairdresser's", "barber's", "off-licence", "corner shop", "department store", "fishmonger", "delicatessen", "deli", "optician's", "optician", "pet shop", "electronics shop", "phone shop", "charity shop", "antique shop", "hardware store", "garden centre", "furniture shop", "gift shop", "sweet shop", "candy store", "ice cream shop", "cake shop", "patisserie", "boutique", "market", "mall", "shopping centre", "petrol station", "launderette", "dry cleaner's", "travel agent's", "bike shop", "stationer's", "tailor's", "cheese shop", "tea shop", "coffee shop", "kiosk", "bazaar"]))
add(I, "emotion", "people", "Name a feeling (an adjective)", "Nomme un sentiment (un adjectif)", scored_list(FEELINGS))
add(I, "personality", "people", "Describe someone's personality (an adjective)", "Décris le caractère de quelqu'un (un adjectif)", scored_list(PERSONALITY))
add(I, "capital", "world", "Name a capital city", "Nomme une capitale", scored_list(CAPITALS), clever=["reykjavik", "canberra"])
add(I, "irr-past", "grammar", "Name an irregular verb in the PAST SIMPLE (e.g. went)", "Nomme un verbe irrégulier au PRÉTÉRIT (ex. went)", scored_list(IRR_PAST), kind="exact")
add(I, "irr-pp", "grammar", "Name an irregular PAST PARTICIPLE (e.g. seen)", "Nomme un PARTICIPE PASSÉ irrégulier (ex. seen)", scored_list(IRR_PP), kind="exact")
add(I, "end-tion", "words", "Name a word that ends in -TION", "Nomme un mot qui finit par -TION", pattern(lambda w: w.endswith("tion") and len(w) >= 6, 2.8))
add(I, "end-ful", "words", "Name an adjective that ends in -FUL", "Nomme un adjectif qui finit par -FUL", pattern(lambda w: w.endswith("ful") and len(w) >= 6 and w not in ("handful", "mouthful", "spoonful", "cupful", "armful", "bucketful"), 2.0))
add(I, "start-un", "words", "Name an adjective that starts with UN- (= not)", "Nomme un adjectif qui commence par UN- (= pas)", pattern(lambda w: w.startswith("un") and len(w) >= 6 and any(s.pos() in "as" for s in wn.synsets(w)) and wn.synsets(w[2:]), 2.3))
add(I, "phrasal-up", "grammar", "Name a phrasal verb with UP (e.g. give up)", "Nomme un verbe à particule avec UP (ex. give up)", phrasal("up"), kind="phrasal:up")
add(I, "rhyme-night", "words", "Name a word that rhymes with NIGHT", "Nomme un mot qui rime avec NIGHT", rhymes("night"))
add(I, "silent-k", "words", "Name a word that starts with a silent K (KN…)", "Nomme un mot qui commence par un K muet (KN…)", pattern(lambda w: w.startswith("kn"), 1.8))
add(I, "illness", "people", "Name an illness or a health problem", "Nomme une maladie ou un problème de santé", scored_list(["cold", "flu", "cough", "headache", "fever", "sore throat", "toothache", "stomach ache", "earache", "backache", "covid", "chickenpox", "measles", "mumps", "asthma", "allergy", "hay fever", "diabetes", "cancer", "migraine", "food poisoning", "sunburn", "rash", "infection", "pneumonia", "bronchitis", "tonsillitis", "appendicitis", "malaria", "tuberculosis", "arthritis", "insomnia", "anaemia", "anemia", "eczema", "acne", "nosebleed", "broken leg", "broken arm", "sprained ankle", "concussion", "blister", "bruise", "cut", "burn", "high temperature", "runny nose", "jet lag", "seasickness", "travel sickness", "hiccups", "a cold", "the flu", "virus", "conjunctivitis", "shingles", "whooping cough", "scurvy", "gout", "vertigo"]))
add(I, "bathroom", "home", "Name something you find in a bathroom", "Nomme un objet de la salle de bain", scored_list(BATHROOM))
add(I, "boat", "world", "Name a type of boat", "Nomme un type de bateau", wn_category(["boat.n.01", "ship.n.01"], 2.2, extra=["boat", "ship", "yacht", "ferry", "canoe", "kayak", "sailing boat", "sailboat", "rowing boat", "speedboat", "submarine", "raft", "cruise ship", "liner", "tanker", "cargo ship", "fishing boat", "lifeboat", "dinghy", "gondola", "barge", "tugboat", "catamaran", "trawler", "pedalo", "galleon", "pirate ship", "aircraft carrier", "warship", "battleship", "frigate", "steamboat", "paddle steamer", "houseboat", "narrowboat", "punt", "jet ski", "hovercraft", "ark", "longboat", "dhow", "junk"]))
add(I, "reptile", "animals", "Name a reptile or an amphibian", "Nomme un reptile ou un amphibien", wn_category(["reptile.n.01", "amphibian.n.03"], 2.0, extra=["snake", "lizard", "crocodile", "alligator", "turtle", "tortoise", "frog", "toad", "newt", "salamander", "gecko", "iguana", "chameleon", "cobra", "python", "anaconda", "rattlesnake", "viper", "adder", "boa", "komodo dragon", "axolotl", "tadpole", "terrapin", "caiman", "gharial", "skink", "monitor lizard", "bearded dragon", "dinosaur"]))
add(I, "herb", "food", "Name a herb or a spice", "Nomme une herbe aromatique ou une épice", scored_list(["salt", "pepper", "basil", "parsley", "mint", "rosemary", "thyme", "oregano", "sage", "coriander", "cilantro", "dill", "chives", "bay leaf", "tarragon", "garlic", "ginger", "cinnamon", "nutmeg", "cloves", "cumin", "paprika", "turmeric", "curry powder", "chilli", "chili", "cayenne", "saffron", "vanilla", "cardamom", "star anise", "fennel", "mustard", "lemongrass", "allspice", "sesame", "poppy seeds", "caraway", "marjoram", "lovage", "chervil", "sumac", "za'atar", "garam masala", "five spice", "juniper", "horseradish", "wasabi", "fenugreek"]))
add(I, "rhyme-ake", "words", "Name a word that rhymes with CAKE", "Nomme un mot qui rime avec CAKE", rhymes("cake"))
add(I, "kitchen-verbs", "food", "Name a cooking verb (e.g. boil)", "Nomme un verbe de cuisine (ex. boil)", scored_list(["boil", "fry", "bake", "roast", "grill", "cook", "cut", "chop", "slice", "dice", "mix", "stir", "whisk", "beat", "peel", "grate", "melt", "pour", "heat", "steam", "toast", "simmer", "poach", "stew", "blend", "knead", "season", "marinate", "mash", "squeeze", "spread", "sprinkle", "drain", "rinse", "wash", "weigh", "measure", "serve", "taste", "barbecue", "microwave", "deep-fry", "stir-fry", "sauté", "saute", "braise", "flambé", "flambe", "whip", "fold", "crush", "mince", "carve", "glaze", "baste", "defrost", "freeze", "chill", "reheat", "scramble", "flip", "toss"]))
add(I, "clothes-acc", "home", "Name an accessory (not clothes!)", "Nomme un accessoire (pas un vêtement !)", scored_list(["bag", "handbag", "backpack", "watch", "glasses", "sunglasses", "earrings", "necklace", "bracelet", "ring", "belt", "scarf", "hat", "cap", "gloves", "umbrella", "wallet", "purse", "tie", "bow tie", "hairband", "headband", "hair clip", "brooch", "cufflinks", "anklet", "pendant", "locket", "chain", "tiara", "crown", "bangle", "choker", "keyring", "badge", "beanie", "beret", "bandana", "suitcase", "briefcase", "clutch", "tote bag", "rucksack", "fan", "walking stick", "monocle", "piercing", "nose ring", "hair tie", "scrunchie"]))

# ---------- ADVANCED ----------
A = "advanced"
add(A, "end-ness", "words", "Name a noun that ends in -NESS", "Nomme un nom qui finit par -NESS", pattern(lambda w: w.endswith("ness") and len(w) >= 7 and w not in ("business", "witness", "harness", "wilderness", "princess"), 1.8))
add(A, "end-ment", "words", "Name a noun that ends in -MENT", "Nomme un nom qui finit par -MENT", pattern(lambda w: w.endswith("ment") and len(w) >= 7, 2.4))
add(A, "end-ous", "words", "Name an adjective that ends in -OUS", "Nomme un adjectif qui finit par -OUS", pattern(lambda w: w.endswith("ous") and len(w) >= 6, 2.2))
add(A, "end-less", "words", "Name an adjective that ends in -LESS", "Nomme un adjectif qui finit par -LESS", pattern(lambda w: w.endswith("less") and len(w) >= 7 and w not in ("unless", "nevertheless", "nonetheless", "regardless"), 1.9))
add(A, "end-ology", "words", "Name a subject that ends in -OLOGY", "Nomme une discipline qui finit par -OLOGY", pattern(lambda w: w.endswith("ology") and len(w) >= 7, 1.6))
add(A, "end-ible", "words", "Name an adjective that ends in -IBLE or -ABLE", "Nomme un adjectif qui finit par -IBLE ou -ABLE", pattern(lambda w: (w.endswith("ible") or w.endswith("able")) and len(w) >= 7 and w not in ("vegetable", "constable", "timetable", "syllable", "turntable", "notable"), 2.6))
add(A, "start-mis", "words", "Name a word that starts with MIS- (= wrongly)", "Nomme un mot qui commence par MIS- (= mal)", pattern(lambda w: w.startswith("mis") and len(w) >= 7 and wn.synsets(w[3:]) and w not in ("mission", "missile", "mistress", "mister", "missionary", "mistletoe", "misery", "miserable", "mist", "misty"), 1.8))
add(A, "start-over", "words", "Name a word that starts with OVER-", "Nomme un mot qui commence par OVER-", pattern(lambda w: w.startswith("over") and len(w) >= 7, 2.0))
add(A, "start-dis", "words", "Name a word that starts with DIS- (= not / opposite)", "Nomme un mot qui commence par DIS- (= pas / contraire)", pattern(lambda w: w.startswith("dis") and len(w) >= 7 and wn.synsets(w[3:]) and w not in ("distance", "distant", "district", "dish", "disk", "disc", "discipline", "discuss", "discussion", "display", "disaster", "disease", "disco", "dismal", "dispute", "distinct", "distribute", "disguise", "dispose"), 2.0))
add(A, "phrasal-out", "grammar", "Name a phrasal verb with OUT (e.g. find out)", "Nomme un verbe à particule avec OUT (ex. find out)", phrasal("out"), kind="phrasal:out")
add(A, "phrasal-off", "grammar", "Name a phrasal verb with OFF (e.g. take off)", "Nomme un verbe à particule avec OFF (ex. take off)", phrasal("off"), kind="phrasal:off")
add(A, "make", "grammar", "MAKE + what? (e.g. make a mistake)", "MAKE + quoi ? (ex. make a mistake)", ranked(MAKE_ORDER), kind="colloc:make")
add(A, "do", "grammar", "DO + what? (e.g. do homework)", "DO + quoi ? (ex. do homework)", ranked(DO_ORDER), kind="colloc:do")
add(A, "syn-big", "words", "Name a synonym of BIG", "Nomme un synonyme de BIG", syn_of("large.a.01", "big.s.03", "huge.s.01", extra=["huge", "enormous", "massive", "giant", "gigantic", "vast", "immense", "colossal", "tremendous", "large", "great", "mammoth", "titanic", "monumental", "hefty", "bulky", "sizeable", "substantial", "jumbo", "mega", "monstrous", "whopping", "humongous", "towering", "mighty", "ample", "considerable", "spacious", "voluminous", "gargantuan", "hulking", "astronomical", "epic", "prodigious", "stupendous"]))
add(A, "syn-happy", "words", "Name a synonym of HAPPY", "Nomme un synonyme de HAPPY", scored_list(["glad", "cheerful", "joyful", "delighted", "pleased", "content", "thrilled", "overjoyed", "ecstatic", "elated", "jolly", "merry", "jubilant", "blissful", "upbeat", "chirpy", "euphoric", "gleeful", "buoyant", "carefree", "contented", "satisfied", "exhilarated", "radiant", "sunny", "light-hearted", "chuffed", "over the moon", "on cloud nine", "beaming", "jovial", "exuberant", "rapturous", "blithe", "sanguine", "cheery", "tickled pink", "in high spirits"]))
add(A, "syn-say", "words", "Name a verb you can use instead of SAY", "Nomme un verbe à utiliser à la place de SAY", scored_list(["tell", "speak", "talk", "state", "claim", "explain", "mention", "reply", "answer", "shout", "scream", "yell", "whisper", "mutter", "mumble", "murmur", "announce", "declare", "argue", "suggest", "add", "admit", "insist", "exclaim", "remark", "comment", "observe", "respond", "retort", "point out", "cry", "call", "ask", "inquire", "enquire", "demand", "beg", "plead", "complain", "boast", "joke", "laugh", "sigh", "groan", "stammer", "stutter", "gasp", "hiss", "snap", "bark", "growl", "warn", "promise", "assure", "confess", "reveal", "report", "repeat", "recite", "utter", "voice", "express", "affirm", "assert", "maintain", "contend", "proclaim", "babble", "chatter", "gossip", "rant"]))
add(A, "dog", "animals", "Name a breed of dog", "Nomme une race de chien", wn_category(["dog.n.01"], 2.2, exclude=["puppy", "pup", "hound", "lapdog", "toy dog", "hunting dog", "working dog", "cur", "mongrel", "mutt", "pooch", "doggy", "doggie", "bitch", "pet", "puppy"], extra=["labrador", "poodle", "bulldog", "beagle", "dalmatian", "chihuahua", "husky", "golden retriever", "german shepherd", "dachshund", "boxer", "pug", "rottweiler", "border collie", "collie", "spaniel", "cocker spaniel", "greyhound", "terrier", "jack russell", "yorkshire terrier", "shih tzu", "corgi", "great dane", "doberman", "saint bernard", "st bernard", "sheepdog", "whippet", "labradoodle", "cockapoo", "schnauzer", "pomeranian", "akita", "malamute", "irish wolfhound", "bloodhound", "basset hound", "pit bull", "staffie", "shiba inu", "samoyed", "newfoundland", "maltese", "bichon frise", "weimaraner", "vizsla"]))
add(A, "gem", "world", "Name a precious stone or a metal", "Nomme une pierre précieuse ou un métal", scored_list(["gold", "silver", "diamond", "ruby", "emerald", "sapphire", "pearl", "copper", "iron", "steel", "bronze", "platinum", "aluminium", "aluminum", "tin", "lead", "zinc", "nickel", "titanium", "mercury", "brass", "amethyst", "topaz", "opal", "jade", "garnet", "turquoise", "aquamarine", "amber", "onyx", "quartz", "crystal", "coral", "jet", "lapis lazuli", "moonstone", "peridot", "tanzanite", "tourmaline", "obsidian", "agate", "jasper", "cobalt", "chromium", "tungsten", "uranium", "lithium", "magnesium", "pewter", "palladium", "rhodium", "osmium", "iridium", "beryl", "zircon", "malachite"]))
add(A, "crime", "people", "Name a crime", "Nomme un crime ou un délit", scored_list(["theft", "robbery", "burglary", "shoplifting", "fraud", "kidnapping", "smuggling", "vandalism", "arson", "assault", "blackmail", "bribery", "forgery", "hacking", "piracy", "speeding", "drink driving", "drunk driving", "trespassing", "pickpocketing", "mugging", "hijacking", "terrorism", "treason", "perjury", "embezzlement", "extortion", "money laundering", "tax evasion", "identity theft", "stalking", "harassment", "graffiti", "littering", "jaywalking", "poaching", "counterfeiting", "espionage", "looting", "joyriding", "car theft", "cybercrime", "bigamy", "libel", "slander", "contempt of court", "insider trading", "loitering", "fly-tipping", "fare dodging", "carjacking", "racketeering", "manslaughter"]))
add(A, "science", "school", "Name a branch of science or study", "Nomme une branche de la science ou des études", scored_list(["biology", "chemistry", "physics", "maths", "mathematics", "astronomy", "geology", "ecology", "psychology", "sociology", "anthropology", "archaeology", "economics", "medicine", "botany", "zoology", "genetics", "neuroscience", "engineering", "computer science", "philosophy", "linguistics", "geography", "history", "statistics", "meteorology", "oceanography", "palaeontology", "paleontology", "astrophysics", "biochemistry", "microbiology", "immunology", "pharmacology", "criminology", "theology", "entomology", "ornithology", "seismology", "volcanology", "cardiology", "dermatology", "epidemiology", "forensics", "robotics", "cryptography", "quantum physics", "thermodynamics", "cosmology", "etymology", "phonetics", "nutrition", "agronomy", "horticulture", "virology", "toxicology", "climatology", "glaciology", "mycology", "herpetology"]))
add(A, "ough", "words", "Name a word with OUGH in it", "Nomme un mot qui contient OUGH", pattern(lambda w: "ough" in w, 1.6))
add(A, "irr-pp-adv", "grammar", "Name an irregular PAST PARTICIPLE (e.g. written)", "Nomme un PARTICIPE PASSÉ irrégulier (ex. written)", scored_list(IRR_PP), kind="exact")
add(A, "dinosaur", "animals", "Name a dinosaur or a prehistoric animal", "Nomme un dinosaure ou un animal préhistorique", scored_list(["t-rex", "tyrannosaurus", "tyrannosaurus rex", "velociraptor", "raptor", "triceratops", "stegosaurus", "brachiosaurus", "diplodocus", "pterodactyl", "pteranodon", "ankylosaurus", "spinosaurus", "allosaurus", "iguanodon", "brontosaurus", "apatosaurus", "parasaurolophus", "megalodon", "mammoth", "woolly mammoth", "sabre-toothed tiger", "saber-toothed tiger", "dodo", "archaeopteryx", "plesiosaur", "ichthyosaur", "mosasaurus", "pachycephalosaurus", "compsognathus", "giganotosaurus", "carnotaurus", "dilophosaurus", "gallimimus", "oviraptor", "therizinosaurus", "argentinosaurus", "baryonyx", "deinonychus", "troodon", "mastodon", "woolly rhinoceros", "trilobite", "ammonite", "megatherium", "glyptodon", "smilodon"]))
add(A, "phobia-ish", "words", "Name a word that ends in -ISM", "Nomme un mot qui finit par -ISM", pattern(lambda w: w.endswith("ism") and len(w) >= 6, 2.0))
add(A, "rhyme-ation", "words", "Name a word that rhymes with STATION", "Nomme un mot qui rime avec STATION", rhymes("station", 2.4))

EN = P
P = []

# ======================= FRENCH COURSE (curated) =======================
FR_TOP = [w for w in top_n_list("fr", 60000) if re.fullmatch(r"[a-zàâäçéèêëîïôöùûüÿœæ\-']{3,}", w)]
FR_LEX = set()
for line in open("/root/nltk_data/corpora/omw-1.4/fra/wn-data-fra.tab", encoding="utf-8"):
    p = line.rstrip("\n").split("\t")
    if len(p) >= 3 and p[1].endswith("lemma") and " " not in p[2] and p[2] == p[2].lower():
        FR_LEX.add(p[2])
FR_BLOCK = set("chatte con conne connard connasse merde putain pute salope cul bite nichon nichons enculé couille couilles foutre bordel chier branler baiser niquer bander sexe sexy seins nazi nègre pédé gouine tapette drogue alcool vin bière".split())
FR_DICT = [w for w in FR_TOP if w in FR_LEX and w not in FR_BLOCK]

def frl(words):
    return scored_list(words, "fr")

def frpat(pred, min_z=2.6, max_n=500):
    return pattern(pred, min_z, words=FR_DICT, lang="fr", max_n=max_n)

PP_FR = set()
for inf, pp in re.findall(r'\[\s*"([^"]+)",\s*"[^"]*",\s*"([^"]+)",\s*"(?:avoir|être)"', open("/home/claude/andronicus/irregular-verbs-fr.js", encoding="utf-8").read()):
    regular = (inf.endswith("er") and pp == inf[:-2] + "é") or (inf.endswith("ir") and pp == inf[:-1]) or (inf.endswith("re") and pp == inf[:-2] + "u")
    if not regular and " " not in pp:
        PP_FR.add(pp)
B, I, A = "beginner", "intermediate", "advanced"
def F(text):
    return frl(L(text))
add(B, "fr-fruit", "food", "Name a fruit (in French)", "Nomme un fruit", F("pomme, banane, orange, poire, fraise, cerise, raisin, citron, pêche, abricot, prune, ananas, mangue, kiwi, melon, pastèque, framboise, myrtille, mûre, cassis, groseille, noix de coco, figue, grenade, papaye, litchi, pamplemousse, mandarine, clémentine, nectarine, datte, avocat, tomate, goyave, kaki, coing, kumquat, fruit de la passion, citron vert, olive, rhubarbe, mirabelle, airelle, châtaigne"), clever=["tomate", "avocat"])
add(B, "fr-legume", "food", "Name a vegetable (in French)", "Nomme un légume", F("carotte, pomme de terre, oignon, tomate, salade, laitue, chou, brocoli, chou-fleur, petit pois, haricot, haricot vert, épinard, concombre, poivron, courgette, aubergine, ail, poireau, céleri, champignon, maïs, citrouille, potiron, radis, betterave, asperge, artichaut, navet, panais, patate douce, courge, piment, endive, fenouil, échalote, cresson, igname, chou de bruxelles, blette, topinambour"))
add(B, "fr-couleur", "world", "Name a colour (in French)", "Nomme une couleur", F("rouge, bleu, vert, jaune, noir, blanc, orange, violet, rose, marron, gris, doré, argenté, beige, turquoise, mauve, lilas, bordeaux, pourpre, écarlate, cramoisi, indigo, kaki, crème, ivoire, olive, corail, saumon, moutarde, ambre, bronze, cuivre, fuchsia, émeraude, saphir, rubis, jade, ocre, prune, cerise, azur, bleu marine, bleu ciel, vert foncé, vert clair"))
add(B, "fr-animal-ferme", "animals", "Name a farm animal (in French)", "Nomme un animal de la ferme", F("vache, cochon, mouton, cheval, poule, coq, chèvre, canard, oie, âne, dinde, lapin, agneau, veau, taureau, bœuf, poussin, chat, chien, souris, rat, abeille, paon, jument, poulain, chevreau, porcelet, brebis, bélier, lama, alpaga, caille, faisan, pintade, mulet"))
add(B, "fr-vetement", "home", "Name an item of clothing (in French)", "Nomme un vêtement", F("chemise, t-shirt, pull, jean, pantalon, jupe, robe, manteau, veste, chapeau, casquette, écharpe, gants, chaussettes, chaussures, bottes, baskets, sandales, short, pyjama, sweat, chemisier, cravate, ceinture, costume, uniforme, maillot de bain, bikini, collant, gilet, imperméable, chaussons, bonnet, moufles, salopette, poncho, kimono, survêtement, smoking, tablier, débardeur, blouson, anorak, doudoune, polo"))
add(B, "fr-corps", "people", "Name a part of the body (in French)", "Nomme une partie du corps", F("tête, main, pied, bras, jambe, œil, yeux, oreille, nez, bouche, doigt, orteil, genou, coude, épaule, cou, dos, ventre, cheveux, visage, menton, joue, lèvre, langue, dent, cœur, cerveau, poumon, foie, rein, peau, os, pouce, poignet, cheville, talon, hanche, taille, poitrine, front, sourcil, cil, ongle, paume, mâchoire, gorge, colonne vertébrale, côte, crâne, muscle, cuisse, mollet, nombril, narine, paupière, aisselle, gencive, estomac"))
add(B, "fr-meuble", "home", "Name a piece of furniture (in French)", "Nomme un meuble", F("chaise, table, lit, canapé, bureau, armoire, étagère, bibliothèque, placard, tiroir, tabouret, fauteuil, banc, commode, table de nuit, table basse, buffet, lit superposé, berceau, futon, pouf, rocking-chair, coiffeuse, matelas, hamac, vaisselier, secrétaire, divan, penderie, console"))
add(B, "fr-piece", "home", "Name a room in a house (in French)", "Nomme une pièce de la maison", F("cuisine, chambre, salle de bain, salon, séjour, salle à manger, toilettes, entrée, couloir, garage, grenier, cave, bureau, buanderie, véranda, palier, débarras, cellier, dressing, bibliothèque, salle de jeux, salle de sport, balcon, terrasse, mezzanine, sous-sol"))
add(B, "fr-metier", "people", "Name a job (in French)", "Nomme un métier", F("professeur, médecin, infirmier, infirmière, agriculteur, policier, pompier, cuisinier, boulanger, boucher, serveur, serveuse, chauffeur, pilote, ingénieur, avocat, dentiste, vétérinaire, mécanicien, plombier, électricien, maçon, menuisier, peintre, artiste, chanteur, acteur, actrice, danseur, musicien, écrivain, journaliste, photographe, scientifique, architecte, comptable, banquier, caissier, vendeur, coiffeur, facteur, jardinier, soldat, marin, pêcheur, juge, secrétaire, directeur, informaticien, bibliothécaire, pharmacien, chirurgien, psychologue, astronaute, footballeur, entraîneur, arbitre, tailleur, bijoutier, serrurier, mineur, maître-nageur, traducteur, guide, détective, espion, prêtre, politicien, président, diplomate, économiste, chimiste, physicien, historien, archéologue, fleuriste, pâtissier, fromager, charcutier, poissonnier, libraire, agent immobilier, chauffeur de taxi, hôtesse de l'air, kinésithérapeute"))
add(B, "fr-sport", "people", "Name a sport (in French)", "Nomme un sport", F("football, rugby, tennis, basket, golf, natation, course, cyclisme, vélo, hockey, volley, baseball, boxe, badminton, ping-pong, tennis de table, ski, snowboard, surf, voile, aviron, athlétisme, gymnastique, judo, karaté, escrime, tir à l'arc, escalade, équitation, skate, handball, water-polo, squash, fléchettes, bowling, plongée, triathlon, marathon, lutte, pétanque, curling, patinage, kayak, canoë, randonnée, danse, yoga"), clever=["pétanque"])
add(B, "fr-famille", "people", "Name a family member (in French)", "Nomme un membre de la famille", F("mère, maman, père, papa, parent, frère, sœur, fils, fille, grand-mère, mamie, grand-père, papi, tante, oncle, cousin, cousine, neveu, nièce, mari, femme, bébé, jumeau, jumelle, belle-mère, beau-père, demi-frère, demi-sœur, parrain, marraine, petit-fils, petite-fille, arrière-grand-mère, arrière-grand-père, beau-frère, belle-sœur"))
add(B, "fr-meteo", "world", "Name a weather word (in French)", "Nomme un mot de la météo", F("soleil, pluie, neige, vent, nuage, brouillard, orage, tonnerre, éclair, grêle, glace, gel, givre, brume, bruine, averse, chaud, froid, tiède, frais, humide, sec, ouragan, tornade, arc-en-ciel, brise, tempête, canicule, blizzard, verglas, mousson, typhon, cyclone, sécheresse, inondation, ensoleillé, nuageux, pluvieux, venteux, éclaircie"))
add(B, "fr-pays", "world", "Name a country (in French)", "Nomme un pays", F("france, espagne, italie, allemagne, irlande, angleterre, écosse, portugal, belgique, suisse, autriche, pologne, grèce, suède, norvège, danemark, finlande, islande, russie, ukraine, turquie, chine, japon, inde, pakistan, corée, vietnam, thaïlande, indonésie, australie, canada, mexique, brésil, argentine, chili, pérou, colombie, venezuela, cuba, égypte, maroc, algérie, tunisie, sénégal, nigeria, kenya, éthiopie, ghana, cameroun, mali, madagascar, israël, liban, syrie, irak, iran, qatar, jordanie, népal, mongolie, croatie, serbie, hongrie, roumanie, bulgarie, slovaquie, luxembourg, monaco, malte, chypre, estonie, lettonie, lituanie, géorgie, arménie, uruguay, bolivie, équateur, panama, haïti, congo, gabon, niger, tchad, bénin, togo, guinée, sri lanka, cambodge, laos, taïwan, bhoutan, maldives, oman, yémen, koweït, andorre, liechtenstein, vatican, albanie, états-unis, royaume-uni, pays de galles, nouvelle-zélande, afrique du sud, côte d'ivoire, pays-bas, république tchèque"), clever=["vatican", "andorre"])
add(B, "fr-boisson", "food", "Name a drink, no alcohol (in French)", "Nomme une boisson sans alcool", F("eau, lait, thé, café, jus, jus d'orange, jus de pomme, limonade, coca, chocolat chaud, cacao, smoothie, milk-shake, soda, sirop, eau gazeuse, eau pétillante, thé glacé, thé vert, tisane, infusion, cappuccino, expresso, café au lait, diabolo, grenadine, menthe à l'eau, orangeade, citronnade, lait de coco, lait d'amande, jus de raisin"))
add(B, "fr-cuisine", "home", "Name something in a kitchen (in French)", "Nomme un objet de la cuisine", F("frigo, réfrigérateur, four, cuisinière, micro-ondes, bouilloire, grille-pain, évier, lave-vaisselle, congélateur, couteau, fourchette, cuillère, assiette, bol, tasse, verre, poêle, casserole, marmite, théière, mixeur, fouet, spatule, louche, râpe, passoire, planche à découper, rouleau à pâtisserie, ouvre-boîte, tire-bouchon, torchon, tablier, balance, pichet, plateau, poubelle, placard, table, chaise, robinet, serviette, cafetière, économe, pince, wok, moule, saladier, cocotte-minute"))
add(B, "fr-rime-eau", "words", "Name a French word ending in -EAU", "Nomme un mot qui finit par -EAU", frpat(lambda w: w.endswith("eau") and len(w) >= 4, 2.0))
add(B, "fr-start-ch", "words", "Name a French word starting with CH", "Nomme un mot qui commence par CH", frpat(lambda w: w.startswith("ch") and len(w) >= 4, 3.0))
add(B, "fr-dessert", "food", "Name a dessert or sweet treat (in French)", "Nomme un dessert ou une sucrerie", F("gâteau, glace, chocolat, biscuit, tarte, crêpe, gaufre, mousse au chocolat, crème brûlée, éclair, macaron, croissant, pain au chocolat, chausson aux pommes, clafoutis, flan, profiterole, mille-feuille, tarte tatin, madeleine, financier, meringue, sorbet, yaourt, salade de fruits, bonbon, sucette, caramel, guimauve, barbe à papa, brioche, beignet, cookie, muffin, brownie, fondant, cheesecake, tiramisu, religieuse, paris-brest, fraisier, galette des rois, bûche de noël, canelé, nougat, praline, calisson, pain d'épices, île flottante, crème caramel"), clever=["canelé", "calisson"])

add(I, "fr-pp", "grammar", "Name an irregular PAST PARTICIPLE (e.g. fait)", "Nomme un PARTICIPE PASSÉ irrégulier (ex. fait)", scored_list(sorted(PP_FR - {"é", ""}), "fr"), kind="exact")
add(I, "fr-tion", "words", "Name a French word ending in -TION", "Nomme un mot qui finit par -TION", frpat(lambda w: w.endswith("tion") and len(w) >= 6, 2.8))
add(I, "fr-ment", "words", "Name an adverb ending in -MENT (e.g. lentement)", "Nomme un adverbe en -MENT (ex. lentement)", frpat(lambda w: w.endswith("ment") and len(w) >= 7 and (w.endswith("emment") or w.endswith("amment") or w[-5] in "eéiuû"), 2.4))
add(I, "fr-magasin", "world", "Name a shop (in French)", "Nomme un magasin", F("boulangerie, pâtisserie, boucherie, charcuterie, poissonnerie, fromagerie, épicerie, supermarché, hypermarché, pharmacie, librairie, papeterie, fleuriste, bijouterie, quincaillerie, droguerie, parfumerie, opticien, tabac, kiosque, marché, bureau de tabac, maison de la presse, bureau de poste, coiffeur, pressing, laverie, animalerie, jardinerie, chocolaterie, confiserie, primeur, traiteur, boutique, friperie, magasin de chaussures, magasin de jouets"))
add(I, "fr-emotion", "people", "Name a feeling (adjective, in French)", "Nomme un sentiment (adjectif)", F("content, heureux, triste, fâché, fatigué, ennuyé, effrayé, excité, nerveux, inquiet, surpris, jaloux, fier, gêné, honteux, calme, détendu, stressé, déçu, confus, agacé, furieux, reconnaissant, anxieux, joyeux, ravi, enchanté, choqué, étonné, curieux, coupable, malheureux, seul, épuisé, frustré, énervé, soulagé, amoureux, nostalgique, mélancolique, serein, impatient"))
add(I, "fr-caractere", "people", "Describe someone's personality (in French)", "Décris le caractère de quelqu'un", F("gentil, sympa, sympathique, drôle, timide, courageux, intelligent, paresseux, impoli, poli, généreux, égoïste, honnête, patient, impatient, calme, confiant, créatif, curieux, autoritaire, gai, lunatique, sensible, sérieux, sociable, bavard, bruyant, grincheux, serviable, travailleur, fiable, loyal, méchant, attentionné, modeste, arrogant, ambitieux, têtu, extraverti, jaloux, gourmand, doux, sage, maladroit, insolent, fier, humble, optimiste, pessimiste, réservé, sincère, tolérant, déterminé, aventureux, romantique, charmant, spirituel, organisé, désordonné, ordonné, ponctuel, indépendant, responsable, prudent, imprudent, naïf, rusé, vaniteux, lâche"))
add(I, "fr-instrument", "people", "Name a musical instrument (in French)", "Nomme un instrument de musique", F("piano, guitare, violon, batterie, flûte, trompette, saxophone, violoncelle, clarinette, harpe, basse, clavier, flûte à bec, ukulélé, banjo, accordéon, harmonica, trombone, tuba, hautbois, basson, alto, contrebasse, xylophone, triangle, tambourin, cornemuse, orgue, synthétiseur, cor, mandoline, sitar, maracas, castagnettes, cymbales, tambour, clavecin"))
add(I, "fr-ville", "world", "Name a French city", "Nomme une ville française", F("paris, marseille, lyon, toulouse, nice, nantes, strasbourg, montpellier, bordeaux, lille, rennes, reims, toulon, grenoble, dijon, angers, nîmes, villeurbanne, clermont-ferrand, le havre, saint-étienne, brest, limoges, tours, amiens, perpignan, metz, besançon, orléans, rouen, mulhouse, caen, nancy, avignon, cannes, la rochelle, calais, ajaccio, bastia, pau, bayonne, biarritz, annecy, chamonix, colmar, versailles, lourdes, carcassonne, saint-malo, arles, poitiers, troyes"), clever=["colmar"])
add(I, "fr-fromage", "food", "Name a French cheese", "Nomme un fromage", F("camembert, brie, roquefort, comté, emmental, gruyère, chèvre, reblochon, munster, beaufort, cantal, saint-nectaire, raclette, mozzarella, parmesan, feta, cheddar, mimolette, tomme, morbier, époisses, livarot, pont-l'évêque, coulommiers, bleu, fourme d'ambert, saint-marcellin, boursin, vacherin, abondance, ossau-iraty, maroilles, banon, crottin, mont d'or"), clever=["maroilles"])
add(I, "fr-animal", "animals", "Name a wild animal (in French)", "Nomme un animal sauvage", F("lion, tigre, éléphant, girafe, zèbre, singe, ours, loup, renard, cerf, biche, sanglier, lièvre, écureuil, hérisson, blaireau, loutre, castor, kangourou, koala, panda, gorille, chimpanzé, hippopotame, rhinocéros, crocodile, serpent, léopard, guépard, jaguar, puma, lynx, hyène, chameau, dromadaire, buffle, bison, élan, renne, phoque, morse, baleine, dauphin, requin, aigle, hibou, chouette, pingouin, manchot, autruche, flamant rose, perroquet, chauve-souris, taupe, raton laveur, paresseux, tatou, ornithorynque, ours polaire"), clever=["ornithorynque"])
add(I, "fr-start-pr", "words", "Name a French word starting with PR", "Nomme un mot qui commence par PR", frpat(lambda w: w.startswith("pr") and len(w) >= 5, 3.2))
add(I, "fr-transport", "world", "Name a way to travel (in French)", "Nomme un moyen de transport", F("voiture, bus, train, avion, vélo, bateau, taxi, tramway, métro, moto, scooter, camion, camionnette, car, ferry, hélicoptère, à pied, cheval, trottinette, skate, rollers, canoë, kayak, voilier, montgolfière, fusée, téléphérique, sous-marin, jet-ski, péniche, tracteur, tgv, rer, navette, remorqueur, deltaplane, parapente"))
add(I, "fr-ecole", "school", "Name something in your school bag (in French)", "Nomme quelque chose dans ton cartable", F("stylo, crayon, gomme, règle, taille-crayon, cahier, livre, manuel, classeur, trousse, calculatrice, ciseaux, colle, agrafeuse, chemise, agenda, surligneur, feutre, crayon de couleur, compas, rapporteur, équerre, dictionnaire, ordinateur, tablette, gourde, goûter, clés, téléphone, copie, feuille, cahier de textes, effaceur, correcteur, blanco, bâton de colle"))
add(A, "fr-subj", "grammar", "An expression followed by the subjunctive (il faut que…)", "Une expression suivie du subjonctif (il faut que…)", ranked(["il faut que", "vouloir que", "bien que", "pour que", "avant que", "à condition que", "afin que", "sans que", "jusqu'à ce que", "il est important que", "il est nécessaire que", "il est possible que", "il se peut que", "douter que", "avoir peur que", "souhaiter que", "aimer que", "préférer que", "être content que", "regretter que", "exiger que", "demander que", "il vaut mieux que", "il est dommage que", "quoique", "craindre que", "de peur que", "en attendant que", "attendre que", "désirer que", "ordonner que", "permettre que", "interdire que", "s'étonner que", "il est temps que", "être triste que", "être surpris que"]), kind="exact")
add(A, "fr-eur", "words", "Name a French noun ending in -EUR", "Nomme un nom qui finit par -EUR", frpat(lambda w: w.endswith("eur") and len(w) >= 6, 2.4))
add(A, "fr-ite", "words", "Name a French noun ending in -ITÉ", "Nomme un nom qui finit par -ITÉ", frpat(lambda w: w.endswith("ité") and len(w) >= 6, 2.4))
add(A, "fr-circonflexe", "words", "Name a French word with a circumflex (â ê î ô û)", "Nomme un mot avec un accent circonflexe (â ê î ô û)", frpat(lambda w: any(c in w for c in "âêîôû"), 3.2))
add(A, "fr-in", "words", "Name a French adjective starting with IN-/IM- (= not)", "Nomme un adjectif qui commence par IN-/IM- (= pas)", F("impossible, inutile, incroyable, inconnu, indépendant, injuste, inquiet, incapable, inconscient, incorrect, indéfini, inégal, infini, inhabituel, inoubliable, insupportable, intolérant, invisible, immobile, impatient, impoli, imparfait, imprévu, imprudent, impur, inattendu, incertain, inconfortable, indiscret, inefficace, inexact, inévitable, inhumain, inoffensif, insensible, instable, insuffisant, invalide, irréel, irresponsable, illégal, illisible, illimité, immature, immense, immortel, impardonnable, impensable, impuissant"))
add(A, "fr-avoir", "words", "Name a French expression with AVOIR (avoir faim…)", "Nomme une expression avec AVOIR (avoir faim…)", ranked(["avoir faim", "avoir soif", "avoir froid", "avoir chaud", "avoir peur", "avoir sommeil", "avoir raison", "avoir tort", "avoir besoin", "avoir envie", "avoir mal", "avoir honte", "avoir l'air", "avoir de la chance", "avoir lieu", "avoir hâte", "avoir du mal", "avoir l'habitude", "avoir le temps", "avoir confiance", "avoir horreur", "avoir le trac", "avoir la flemme", "avoir la pêche", "avoir le cafard", "avoir la chair de poule", "avoir le coup de foudre", "avoir la tête dans les nuages", "avoir du pain sur la planche", "avoir un chat dans la gorge", "avoir une faim de loup", "avoir le cœur sur la main", "avoir les yeux plus gros que le ventre", "avoir un poil dans la main"]), kind="colloc:avoir")
add(A, "fr-etre", "words", "Name a French expression with ÊTRE or FAIRE (faire la vaisselle…)", "Nomme une expression avec ÊTRE ou FAIRE (faire la vaisselle…)", ranked(["faire la vaisselle", "faire les courses", "faire le ménage", "faire du sport", "faire attention", "faire la cuisine", "faire ses devoirs", "faire la queue", "faire la fête", "faire du vélo", "faire une promenade", "faire un tour", "faire beau", "faire froid", "faire chaud", "faire la grasse matinée", "faire connaissance", "faire exprès", "faire semblant", "faire peur", "faire plaisir", "faire de son mieux", "faire la tête", "faire la bise", "être en retard", "être en avance", "être d'accord", "être en train de", "être à l'heure", "être en forme", "être sur le point de", "être de bonne humeur", "être de mauvaise humeur", "être dans la lune", "être au courant", "être pressé", "être bien dans sa peau", "être aux anges", "être tiré à quatre épingles", "faire la sourde oreille", "faire chou blanc", "faire d'une pierre deux coups"]), kind="exact")

FR = P

def dump(name, prompts):
    data = {}
    for p in prompts:
        data.setdefault(p["level"], []).append({k: v for k, v in p.items() if k != "level"})
    js = "/* Deep Dive answers (built by build_dive.py). Tiers: 0 Sardine · 1 Show-off · 2 Shoal · 3 Rare pearl · 4 Abyss · 5 One in a million */\n"
    js += "window.ANDRONICUS_DIVE_DATA = window.ANDRONICUS_DIVE_DATA || {};\nwindow.ANDRONICUS_DIVE_DATA[" + json.dumps(name) + "] = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    open("/home/claude/andronicus/dive-data-" + name + ".js", "w", encoding="utf-8").write(js)
    counts = {k: len(v) for k, v in data.items()}
    sizes = sum(sum(len(t) for t in p["t"]) for p in prompts)
    print(name, counts, "answers:", sizes, "bytes:", len(js))

dump("en", EN)
dump("fr", FR)
