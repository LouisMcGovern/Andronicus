"""Automatic extra answers for Blown Away, taken from WordNet (English) and the Open Multilingual
WordNet (French). Every word found here is a real member of the category, so it is accepted; it is
scored by how rare it is and never lands in the most common tier.
"""
import re
from nltk.corpus import wordnet as wn
from wordfreq import zipf_frequency

EN_ROOTS = {
    "fruit": ["edible_fruit.n.01", "berry.n.01", "citrus.n.01"],
    "vegetable": ["vegetable.n.01", "root_vegetable.n.01", "cruciferous_vegetable.n.01", "legume.n.03"],
    "colour": ["chromatic_color.n.01", "achromatic_color.n.01"],
    "bird": ["bird.n.01"],
    "clothes": ["garment.n.01", "footwear.n.02", "headdress.n.01", "clothing.n.01", "nightwear.n.01", "undergarment.n.01"],
    "body": ["external_body_part.n.01", "body_part.n.01"],
    "furniture": ["furniture.n.01", "seat.n.03"],
    "drink": ["soft_drink.n.01", "fruit_juice.n.01", "milk.n.01", "coffee.n.01", "tea.n.01", "chocolate.n.02", "milkshake.n.01", "water.n.06"],
    "transport": ["vehicle.n.01", "craft.n.02", "public_transport.n.01"],
    "sport": ["sport.n.01", "athletic_game.n.01", "contact_sport.n.01", "outdoor_sport.n.01", "water_sport.n.01", "skiing.n.01", "track_and_field.n.01", "gymnastics.n.01"],
    "family": ["relative.n.01"],
    "job": ["worker.n.01", "professional.n.01", "skilled_worker.n.01", "health_professional.n.01", "employee.n.01", "serviceman.n.01", "creator.n.02", "performer.n.01", "scientist.n.01", "official.n.01", "leader.n.01", "merchant.n.01", "expert.n.01"],
    "subject": ["discipline.n.01", "science.n.01", "humanistic_discipline.n.01", "language.n.01"],
    "kitchen": ["kitchen_utensil.n.01", "cooking_utensil.n.01", "kitchen_appliance.n.01", "tableware.n.01", "cutlery.n.02", "crockery.n.01", "cookware.n.01", "home_appliance.n.01"],
    "shape": ["plane_figure.n.01", "solid.n.03", "polygon.n.01", "polyhedron.n.01"],
    "dessert": ["dessert.n.01", "cake.n.03", "cookie.n.01", "candy.n.01", "frozen_dessert.n.01", "pudding.n.01", "pastry.n.02", "pie.n.01", "sweet.n.03"],
    "insect": ["insect.n.01", "arachnid.n.01", "myriapod.n.01", "larva.n.01", "worm.n.01", "slug.n.07", "snail.n.01", "woodlouse.n.01"],
    "sea": ["saltwater_fish.n.01", "food_fish.n.01", "cetacean.n.01", "pinniped_mammal.n.01", "crustacean.n.01", "mollusk.n.01", "coelenterate.n.01", "echinoderm.n.01", "shark.n.01", "ray.n.07", "sea_turtle.n.01", "seabird.n.01", "sea_cow.n.01", "sponge.n.04", "eel.n.02", "flatfish.n.02"],
    "tree": ["tree.n.01"],
    "flower": ["flower.n.01", "bulbous_plant.n.01"],
    "instrument": ["musical_instrument.n.01"],
    "building": ["building.n.01", "house.n.01", "housing.n.01", "place_of_worship.n.01"],
    "shop": ["shop.n.01", "mercantile_establishment.n.01"],
    "capital": [],  # filled from instances below
    "country": [],
    "illness": ["disease.n.01", "illness.n.01", "ailment.n.01", "injury.n.01", "symptom.n.01", "disorder.n.01", "infection.n.01", "pain.n.01"],
    "boat": ["boat.n.01", "ship.n.01", "vessel.n.02", "small_boat.n.01", "sailing_vessel.n.01"],
    "reptile": ["reptile.n.01", "amphibian.n.03"],
    "herb": ["herb.n.02", "spice.n.02", "flavorer.n.01", "herb.n.01"],
    "kitchen-verbs": ["cook.v.03", "cut.v.01", "mix.v.01", "heat.v.01", "prepare.v.02"],
    "clothes-acc": ["accessory.n.01", "jewelry.n.01", "bag.n.04", "headdress.n.01", "glove.n.02", "neckwear.n.01", "spectacles.n.01", "wristwatch.n.01", "umbrella.n.01", "belt.n.02"],
    "car-part": ["auto_part.n.01"],
    "bread": ["bread.n.01", "pastry.n.02", "bun.n.01", "quick_bread.n.01", "flatbread.n.01"],
    "meat-fish": ["meat.n.01", "fish.n.02", "seafood.n.01", "poultry.n.02", "game.n.07", "sausage.n.01", "shellfish.n.01"],
    "nut": ["edible_nut.n.01", "edible_seed.n.01", "seed.n.01"],
    "sauce": ["sauce.n.01", "condiment.n.01", "dressing.n.04", "relish.n.02", "spread.n.05", "dip.n.04", "gravy.n.01"],
    "language": ["natural_language.n.01"],
    "material": ["fabric.n.01", "metal.n.01", "building_material.n.01", "wood.n.01", "plastic.n.01", "paper.n.01", "stone.n.02", "mineral.n.01", "fiber.n.01", "leather.n.01", "glass.n.01", "rubber.n.01", "alloy.n.01", "ceramic.n.01", "textile.n.01"],
    "disaster": ["natural_disaster.n.01", "storm.n.01", "geological_phenomenon.n.01", "calamity.n.01", "flood.n.01", "fire.n.01"],
    "landform": ["geological_formation.n.01", "body_of_water.n.01", "land.n.04", "natural_elevation.n.01", "depression.n.08", "slope.n.01", "biome.n.01", "wetland.n.01", "forest.n.01", "field.n.01"],
    "body-organ": ["internal_organ.n.01", "organ.n.01", "bone.n.01", "gland.n.01", "blood_vessel.n.01", "muscle.n.01", "body_fluid.n.01", "nerve.n.01", "joint.n.01", "cell.n.02", "tissue.n.01"],
    "sport-kit": ["sports_equipment.n.01", "ball.n.01", "game_equipment.n.01", "racket.n.04", "club.n.03", "protective_garment.n.01", "gymnastic_apparatus.n.01", "skate.n.01", "ski.n.01", "board.n.09"],
    "space": ["celestial_body.n.01", "star.n.01", "planet.n.01", "spacecraft.n.01", "satellite.n.02", "constellation.n.02", "galaxy.n.01", "nebula.n.03", "comet.n.01", "meteor.n.01", "asteroid.n.01"],
    "tool": ["hand_tool.n.01", "power_tool.n.01", "garden_tool.n.01", "tool.n.01", "cutting_implement.n.01", "measuring_instrument.n.01"],
    "festival": ["holiday.n.01", "religious_holiday.n.01", "festival.n.01", "festival.n.02", "legal_holiday.n.01", "christian_holy_day.n.01", "jewish_holy_day.n.01", "party.n.02", "celebration.n.01", "anniversary.n.01"],
    "dog": ["dog.n.01"],
    "gem": ["gem.n.02", "precious_stone.n.01", "transparent_gem.n.01", "opaque_gem.n.01", "noble_metal.n.01", "metallic_element.n.01", "alloy.n.01"],
    "crime": ["crime.n.01", "felony.n.01", "misdemeanor.n.01", "transgression.n.01", "wrongdoing.n.02", "offense.n.03", "theft.n.01", "fraud.n.01", "homicide.n.01", "assault.n.01"],
    "science": ["science.n.01", "natural_science.n.01", "social_science.n.01", "discipline.n.01", "life_science.n.01", "engineering.n.02", "medicine.n.02", "mathematics.n.01"],
    "dinosaur": ["dinosaur.n.01", "pterosaur.n.01", "plesiosaur.n.01", "ichthyosaur.n.01", "mammoth.n.01", "mastodon.n.01", "saber-toothed_tiger.n.01", "trilobite.n.01", "ammonite.n.01"],
    "zoo": ["placental.n.01", "marsupial.n.01", "bird.n.01", "reptile.n.01", "amphibian.n.03", "monotreme.n.01"],
    "toy": ["plaything.n.01", "game.n.01", "board_game.n.01", "doll.n.01", "puzzle.n.01", "ball.n.01"],
    "wheels": ["wheeled_vehicle.n.01", "aircraft.n.01"],
    "fly": ["bird.n.01", "aircraft.n.01", "flying_insect.n.01", "dipterous_insect.n.01", "lepidopterous_insect.n.01", "hymenopterous_insect.n.01", "odonate.n.01", "bat.n.01", "beetle.n.01", "kite.n.03"],
    "sky": ["celestial_body.n.01", "cloud.n.02", "aircraft.n.01", "atmospheric_phenomenon.n.01", "bird.n.01"],
    "weather": ["weather.n.01", "atmospheric_phenomenon.n.01", "precipitation.n.03", "wind.n.01", "storm.n.01", "cloud.n.02", "fog.n.02"],
    "mammal": ["placental.n.01", "marsupial.n.01", "monotreme.n.01"],
    "literature": ["writing.n.02", "literary_composition.n.01", "book.n.01", "publication.n.01", "poem.n.01", "story.n.01", "drama.n.01", "essay.n.01", "letter.n.01", "biography.n.01"],
    "money-word": ["money.n.01", "currency.n.01", "finance.n.01", "payment.n.01", "income.n.01", "tax.n.01", "debt.n.01", "loan.n.01", "account.n.01", "commerce.n.01", "economy.n.01", "investment.n.01", "price.n.01", "cost.n.01", "coin.n.01", "depository_financial_institution.n.01"],
    "tech-word": ["computer.n.01", "software.n.01", "program.n.07", "computer_network.n.01", "web_site.n.01", "electronic_device.n.01", "data.n.01", "peripheral.n.01", "computer_memory.n.01", "hardware.n.03"],
    "court": ["legal_proceeding.n.01", "lawyer.n.01", "judge.n.01", "court.n.01", "verdict.n.01", "prison_term.n.01", "testimony.n.01", "juror.n.01", "crime.n.01", "trial.n.01"],
    "environment": ["pollution.n.01", "pollutant.n.01", "renewable_energy.n.01", "fossil_fuel.n.01", "conservation.n.02", "ecosystem.n.01", "waste.n.01", "global_warming.n.01", "deforestation.n.01", "climate.n.01", "energy.n.03"],
    "disaster-x": [],
    "town": ["shop.n.01", "building.n.01", "public_building.n.01", "place_of_worship.n.01", "eating_place.n.01", "station.n.01", "park.n.02", "establishment.n.04", "facility.n.01"],
    "animal-c": ["animal.n.01"],
    "animal-s": ["animal.n.01"],
    "pet": ["domestic_animal.n.01", "rodent.n.01", "small_dog.n.01", "toy_dog.n.01", "parrot.n.01", "lizard.n.01", "snake.n.01", "tropical_fish.n.01", "freshwater_fish.n.01"],
    "farm": ["livestock.n.01", "domestic_animal.n.01", "poultry.n.01", "cattle.n.01", "domestic_sheep.n.01", "domestic_goat.n.01", "swine.n.01", "horse.n.01", "ass.n.03", "farm_animal.n.01"],
    "beach": ["shell.n.03", "seabird.n.01", "crab.n.01", "swimsuit.n.01", "beach_ball.n.01"],
    "garden": ["garden_tool.n.01", "flower.n.01", "shrub.n.01", "herb.n.01", "vegetable.n.01", "garden.n.01", "lawn_mower.n.01", "outbuilding.n.01", "bird.n.01", "insect.n.01", "tree.n.01", "garden_chair.n.01"],
    "hospital": ["health_professional.n.01", "medical_instrument.n.01", "medicine.n.02", "medication.n.01", "patient.n.01", "hospital_room.n.01", "surgical_instrument.n.01", "bandage.n.01"],
    "office": ["office_furniture.n.01", "office_machine.n.01", "writing_implement.n.01", "computer.n.01", "fastener.n.02", "stationery.n.01", "paper.n.01", "file.n.03"],
    "classroom": ["writing_implement.n.01", "school_supply.n.01", "teacher.n.01", "pupil.n.01", "book.n.01", "furniture.n.01", "board.n.03"],
    "camping": ["tent.n.01", "sleeping_bag.n.01", "lamp.n.02", "stove.n.01", "cooking_utensil.n.01", "bag.n.04", "rope.n.01", "knife.n.01", "camping_equipment.n.01"],
    "airport": ["aircraft.n.01", "airport.n.01", "baggage.n.01", "flight_attendant.n.01", "pilot.n.01", "terminal.n.01", "runway.n.04"],
    "music-genre": ["popular_music.n.01", "classical_music.n.01", "jazz.n.01", "rock.n.07", "folk_music.n.01", "dance_music.n.01", "music_genre.n.01", "blues.n.01", "rap.n.04", "soul.n.06"],
    "film-genre": ["movie.n.01", "broadcast.n.02", "genre.n.03", "drama.n.01", "comedy.n.01"],
    "christmas": ["christmas_tree.n.01", "decoration.n.01", "present.n.02", "sweet.n.03"],
    "halloween": ["monster.n.01", "evil_spirit.n.01", "ghost.n.01", "witch.n.01", "costume.n.01", "mask.n.01", "candy.n.01"],
    "breakfast": ["breakfast_food.n.01", "cereal.n.03", "bread.n.01", "egg.n.02", "fruit_juice.n.01", "coffee.n.01", "tea.n.01"],
    "pizza": ["cheese.n.01", "sausage.n.01", "vegetable.n.01", "herb.n.01", "seafood.n.01", "meat.n.01", "mushroom.n.01"],
    "fridge": ["dairy_product.n.01", "meat.n.01", "vegetable.n.01", "edible_fruit.n.01", "beverage.n.01", "condiment.n.01", "leftovers.n.01", "cheese.n.01"],
    "party": ["decoration.n.01", "present.n.02", "party_favor.n.01", "game.n.01", "sweet.n.03", "cake.n.03", "balloon.n.01"],
    "round": ["ball.n.01", "wheel.n.01", "coin.n.01", "disk.n.02", "circle.n.01"],
    "uncountable": [],
}
EN_EXCLUDE = {
    "drink": "alcohol beer wine spirits liquor brandy whisky whiskey vodka gin rum".split(),
    "job": "slave prostitute hooker pimp hitman assassin thief robber criminal".split(),
    "body": "germ lien".split(),
}

def lemma_ok(w):
    return re.fullmatch(r"[a-z][a-z' \-]{1,30}", w) and not re.search(r"\b(genus|family|order|class)\b", w)

def zf_en(w):
    parts = [x for x in re.split(r"[ \-]+", w) if x]
    if not parts:
        return 0
    if len(parts) > 1:
        return min(zipf_frequency(x, "en") for x in parts) - 0.6
    return zipf_frequency(w, "en")

def closure(roots, instances=False):
    out = set()
    for r in roots:
        try:
            s = wn.synset(r)
        except Exception:
            continue
        out.add(s)
        out.update(s.closure(lambda x: x.hyponyms() + (x.instance_hyponyms() if instances else [])))
    return out

def en_from_roots(roots, max_sense=2, min_z=1.2, pos="n"):
    found = set()
    for s in closure(roots):
        for l in s.lemmas():
            w = l.name().replace("_", " ")
            if w != w.lower() and not s.instance_hyponyms() and s.pos() == "n":
                # proper names are only used for instance lists (countries, capitals…)
                pass
            w = w.lower()
            if not lemma_ok(w):
                continue
            ns = wn.synsets(w.replace(" ", "_"), pos=s.pos())
            if s in ns and ns.index(s) > max_sense:
                continue
            if zf_en(w) < min_z:
                continue
            found.add(w)
    return found

def instances_of(root, min_z=1.0):
    out = set()
    for s in closure([root], instances=True):
        for i in s.instance_hyponyms():
            for l in i.lemmas():
                w = l.name().replace("_", " ").lower()
                if lemma_ok(w) and zf_en(w) >= min_z:
                    out.add(w)
    return out

def similar_words(adj_synsets, verb_roots=(), min_z=1.5):
    out = set()
    for name in adj_synsets:
        try:
            s = wn.synset(name)
        except Exception:
            continue
        group = [s] + s.similar_tos() + [x for t in s.similar_tos() for x in t.similar_tos()]
        for g in group:
            for l in g.lemmas():
                w = l.name().replace("_", " ").lower()
                if lemma_ok(w) and zf_en(w) >= min_z:
                    out.add(w)
    for name in verb_roots:
        for s in closure([name], instances=False):
            for l in s.lemmas():
                w = l.name().replace("_", " ").lower()
                if lemma_ok(w) and zf_en(w) >= min_z:
                    out.add(w)
    return out

SYN = {
    "syn-big": (["big.a.01", "large.a.01", "huge.s.01", "tall.a.01"], []),
    "syn-small": (["small.a.01", "little.s.03", "short.a.02"], []),
    "syn-happy": (["happy.a.01", "glad.a.01", "cheerful.a.01", "content.s.02", "joyful.a.01"], []),
    "syn-sad": (["sad.a.01", "sorrowful.a.01", "depressed.s.02", "unhappy.a.01", "gloomy.s.02"], []),
    "syn-good": (["good.a.01", "excellent.s.01", "great.s.06", "fantastic.s.02", "superior.a.01"], []),
    "syn-bad": (["bad.a.01", "awful.s.02", "evil.a.01", "inferior.a.01", "unpleasant.a.01"], []),
    "syn-fast": (["fast.a.01", "quick.s.01", "speedy.s.01", "rapid.s.02"], []),
    "syn-angry": (["angry.a.01", "annoyed.s.01", "furious.s.01"], []),
    "syn-beautiful": (["beautiful.a.01", "pretty.s.01", "attractive.a.01", "handsome.s.01", "picturesque.s.01"], []),
    "syn-funny": (["amusing.s.02", "humorous.a.01", "funny.s.02", "laughable.s.01"], []),
    "syn-smart": (["intelligent.a.01", "bright.s.07", "clever.s.03", "smart.a.01", "wise.a.01"], []),
    "syn-scared": (["afraid.a.01", "frightened.s.01", "fearful.a.01", "nervous.s.03", "timid.a.01"], []),
    "syn-walk": ([], ["walk.v.01", "march.v.01", "stroll.v.01", "trudge.v.01", "hike.v.01", "travel.v.01"]),
    "syn-look": ([], ["look.v.01", "watch.v.01", "examine.v.02", "see.v.01", "stare.v.01", "glance.v.01", "peep.v.01"]),
    "syn-say": ([], ["say.v.01", "state.v.01", "tell.v.02", "talk.v.02", "shout.v.01", "whisper.v.01", "express.v.02", "utter.v.02", "communicate.v.02", "answer.v.01", "ask.v.01"]),
    "emotion": (["happy.a.01", "sad.a.01", "angry.a.01", "afraid.a.01", "tired.a.01", "excited.a.01", "nervous.s.03", "surprised.a.01", "jealous.s.01", "proud.a.01", "ashamed.a.01", "bored.s.01", "calm.a.02", "lonely.s.03", "confused.s.02", "worried.s.01", "embarrassed.s.01", "relaxed.a.01", "disappointed.s.01"], []),
    "taste": (["salty.a.02", "sweet.a.01", "sour.a.01", "bitter.a.02", "spicy.s.01", "delicious.s.01", "tasteless.a.01", "tasty.a.01", "crisp.s.03", "tender.a.01", "juicy.a.01", "creamy.s.01", "rich.a.04", "bland.s.01"], []),
    "appearance": (["tall.a.01", "short.a.03", "fat.a.01", "thin.a.03", "beautiful.a.01", "ugly.a.01", "young.a.01", "old.a.02", "attractive.a.01", "unattractive.a.01", "bald.a.01", "hairy.a.01", "muscular.s.01", "pale.s.03", "tidy.a.01", "untidy.a.01"], []),
    "personality": (["kind.a.01", "friendly.a.01", "shy.s.01", "generous.a.01", "selfish.a.01", "honest.a.01", "lazy.s.01", "patient.a.01", "polite.a.01", "rude.s.01", "brave.a.01", "cheerful.a.01", "stubborn.s.01", "clever.s.03", "creative.a.01", "careful.a.01", "loyal.a.01", "arrogant.s.01", "modest.a.01", "mean.s.03", "sensible.s.01", "sensitive.a.01", "talkative.s.01", "ambitious.a.01", "curious.s.01"], []),
    "action-verb": ([], ["move.v.03", "jump.v.01", "run.v.01", "walk.v.01", "touch.v.01", "throw.v.01", "kick.v.01", "hit.v.03", "dance.v.01", "climb.v.01", "swim.v.01", "turn.v.01", "bend.v.01", "hold.v.02", "carry.v.01", "push.v.01", "pull.v.01", "lift.v.01", "sit.v.01", "stand.v.01", "lie.v.02", "crawl.v.01", "smile.v.01", "laugh.v.01", "cry.v.02", "gesticulate.v.01"]),
    "kitchen-verbs": ([], ["cook.v.03", "cook.v.02", "cut.v.01", "chop.v.02", "slice.v.03", "mix.v.01", "stir.v.01", "beat.v.08", "heat.v.01", "fry.v.01", "boil.v.01", "bake.v.01", "roast.v.01", "grill.v.01", "season.v.01", "peel.v.03", "grate.v.03", "pour.v.01", "knead.v.01", "freeze.v.03", "melt.v.01"]),
    "morning": ([], ["wake.v.02", "wash.v.02", "dress.v.02", "eat.v.01", "drink.v.01", "brush.v.04", "groom.v.04", "shower.v.01", "exercise.v.01", "leave.v.01", "commute.v.01", "stretch.v.04"]),
}

def en_pattern_extra():
    """Word-pattern prompts that WordNet can answer completely."""
    lemmas = set()
    for s in wn.all_synsets():
        for l in s.lemmas():
            lemmas.add(l.name().replace("_", " ").lower())
    verbs = set(l.name().lower() for s in wn.all_synsets("v") for l in s.lemmas() if "_" not in l.name())
    nouns_people = set()
    for s in closure(["person.n.01"], instances=False):
        for l in s.lemmas():
            w = l.name().replace("_", " ").lower()
            if lemma_ok(w):
                nouns_people.add(w)
    ok = lambda w, z=1.5: lemma_ok(w) and zf_en(w) >= z
    out = {}
    out["silent-k"] = {w for w in lemmas if w.startswith("kn") and " " not in w and ok(w, 1.3)}
    out["silent-w"] = {w for w in lemmas if w.startswith("wr") and " " not in w and ok(w, 1.3)}
    out["silent-b"] = {w for w in lemmas if " " not in w and re.search(r"(mb|mbs|mbed|mbing|mber s?)$|bt|mbing$", w) and not re.search(r"(umber|imber|amber|ember|omber)$", w) and ok(w, 1.3)}
    out["silent-b"] |= {w for w in lemmas if re.fullmatch(r"(plumber|climber|bomber|comber|beachcomber|plumbers|climbers)", w)}
    out["ough"] = {w for w in lemmas if "ough" in w and " " not in w and ok(w, 1.3)}
    out["start-re"] = {w for w in verbs if w.startswith("re") and len(w) > 4 and w[2:] in verbs and ok(w, 1.5)}
    out["start-mis"] = {w for w in lemmas if w.startswith("mis") and len(w) > 5 and w[3:] in lemmas and " " not in w and ok(w, 1.3)}
    out["compound-book"] = {w for w in lemmas if "book" in w and w != "book" and not w.startswith("book of") and len(w) <= 22 and ok(w, 1.2)}
    out["compound-sun"] = {w for w in lemmas if (w.startswith("sun") or "water" in w) and w not in ("sun", "water") and not re.match(r"sun(n[ia]|d[ae]r|g$|k)", w) and len(w) <= 22 and ok(w, 1.2)}
    out["phrasal-in"] = {w for w in lemmas if re.fullmatch(r"[a-z]+ in", w) and w.split()[0] in verbs and ok(w, 1.0)}
    out["phrasal-over"] = {w for w in lemmas if re.fullmatch(r"[a-z]+ over", w) and w.split()[0] in verbs and ok(w, 1.0)}
    out["phrasal-down"] = {w for w in lemmas if re.fullmatch(r"[a-z]+ down", w) and w.split()[0] in verbs and ok(w, 1.0)}
    out["phrasal-on"] = {w for w in lemmas if re.fullmatch(r"[a-z]+ on", w) and w.split()[0] in verbs and ok(w, 1.0)}
    out["phrasal-up"] = {w for w in lemmas if re.fullmatch(r"[a-z]+ up", w) and w.split()[0] in verbs and ok(w, 1.0)}
    out["phrasal-out"] = {w for w in lemmas if re.fullmatch(r"[a-z]+ out", w) and w.split()[0] in verbs and ok(w, 1.0)}
    out["phrasal-off"] = {w for w in lemmas if re.fullmatch(r"[a-z]+ off", w) and w.split()[0] in verbs and ok(w, 1.0)}
    return out

EN_KEEP = set("""fruit vegetable colour bird clothes clothes-acc body body-organ furniture drink transport sport kitchen
dessert insect sea tree flower instrument building shop capital country language illness boat reptile bread meat-fish
nut sauce material disaster landform sport-kit space tool dog gem dinosaur wheels weather mammal music-genre festival
family round beach pet farm money-word tech-word literature herb toy job subject shape science crime""".split())
EN_ROOTS.update({
    "literature": ["literary_composition.n.01", "book.n.01", "poem.n.01", "story.n.01", "drama.n.01", "essay.n.01", "biography.n.01", "novel.n.01", "reference_book.n.01"],
    "herb": ["herb.n.02", "spice.n.02"],
    "sauce": ["sauce.n.01", "condiment.n.01", "relish.n.02", "dip.n.04", "gravy.n.01", "salad_dressing.n.01"],
    "toy": ["plaything.n.01", "board_game.n.01", "doll.n.01"],
    "subject": ["discipline.n.01", "science.n.01", "humanistic_discipline.n.01"],
    "shape": ["polygon.n.01", "polyhedron.n.01"],
    "science": ["science.n.01", "natural_science.n.01", "social_science.n.01", "life_science.n.01", "engineering.n.02", "mathematics.n.01"],
    "crime": ["crime.n.01", "felony.n.01", "misdemeanor.n.01", "theft.n.01", "fraud.n.01", "homicide.n.01", "assault.n.01"],
    "landform": ["geological_formation.n.01", "body_of_water.n.01", "natural_elevation.n.01", "wetland.n.01", "forest.n.01"],
    "family": ["relative.n.01"],
})
SYN = {
    "syn-big": (["big.a.01", "large.a.01", "huge.s.01"], []),
    "syn-small": (["small.a.01"], []),
    "syn-happy": (["happy.a.01", "glad.a.01", "cheerful.a.01", "joyful.a.01"], []),
    "syn-sad": (["sad.a.01", "sorrowful.a.01", "unhappy.a.01"], []),
    "syn-good": (["good.a.01", "excellent.s.01"], []),
    "syn-bad": (["bad.a.01"], []),
    "syn-fast": (["fast.a.01", "quick.s.01", "speedy.s.01", "rapid.s.02"], []),
    "syn-angry": (["angry.a.01", "annoyed.s.01", "furious.s.01"], []),
    "syn-beautiful": (["beautiful.a.01", "pretty.s.01", "handsome.s.01"], []),
    "syn-funny": (["amusing.s.02", "humorous.a.01", "laughable.s.01"], []),
    "syn-smart": (["intelligent.a.01", "smart.a.01"], []),
    "syn-scared": (["afraid.a.01", "frightened.s.01"], []),
    "syn-walk": ([], ["walk.v.01"]),
    "syn-look": ([], ["look.v.01", "stare.v.01", "glance.v.01", "peep.v.01", "watch.v.01"]),
}

def build_en():
    out = {}
    for pid, roots in EN_ROOTS.items():
        if roots and pid in EN_KEEP:
            out[pid] = en_from_roots(roots)
    out["capital"] = instances_of("national_capital.n.01") | instances_of("state_capital.n.01")
    countries = set()
    for r in ["african_country.n.01", "asian_country.n.01", "european_country.n.01", "south_american_country.n.01", "north_american_country.n.01", "central_american_country.n.01"]:
        countries |= instances_of(r)
    out["country"] = countries
    out["language"] = out.get("language", set()) | instances_of("natural_language.n.01")
    for pid, (adjs, verbs) in SYN.items():
        out[pid] = out.get(pid, set()) | similar_words(adjs, verbs)
    animals = en_from_roots(["mammal.n.01", "bird.n.01", "reptile.n.01", "amphibian.n.03", "fish.n.01", "insect.n.01", "arachnid.n.01", "crustacean.n.01", "mollusk.n.01"])
    for letter, pid in (("c", "animal-c"), ("s", "animal-s")):
        out[pid] = {w for w in animals if w.startswith(letter) and zf_en(w) >= 2.0}
    out["end-er-person"] = {w for w in out.get("job", set()) if w.endswith(("er", "or")) and " " not in w}
    for pid, words in EN_EXCLUDE.items():
        out[pid] = out.get(pid, set()) - set(words)
    for pid, words in en_pattern_extra().items():
        out[pid] = out.get(pid, set()) | words
    return {k: sorted(v) for k, v in out.items()}

# ---------------- French (Open Multilingual WordNet) ----------------
FR_ROOTS = {
    "fr-fruit": EN_ROOTS["fruit"], "fr-legume": EN_ROOTS["vegetable"], "fr-couleur": EN_ROOTS["colour"],
    "fr-animal-ferme": EN_ROOTS["farm"], "fr-vetement": EN_ROOTS["clothes"], "fr-corps": EN_ROOTS["body"],
    "fr-meuble": EN_ROOTS["furniture"], "fr-metier": EN_ROOTS["job"], "fr-sport": EN_ROOTS["sport"],
    "fr-famille": EN_ROOTS["family"], "fr-meteo": EN_ROOTS["weather"], "fr-cuisine": EN_ROOTS["kitchen"],
    "fr-dessert": EN_ROOTS["dessert"], "fr-mer": EN_ROOTS["sea"], "fr-insecte": EN_ROOTS["insect"],
    "fr-jouet": EN_ROOTS["toy"], "fr-jardin": EN_ROOTS["garden"], "fr-lieu-ville": EN_ROOTS["town"],
    "fr-salle-bain": [], "fr-forme": EN_ROOTS["shape"], "fr-maladie": EN_ROOTS["illness"],
    "fr-langue": EN_ROOTS["language"], "fr-musique": EN_ROOTS["music-genre"], "fr-film": EN_ROOTS["film-genre"],
    "fr-viennoiserie": EN_ROOTS["bread"], "fr-fleur": EN_ROOTS["flower"], "fr-arbre": EN_ROOTS["tree"],
    "fr-outil": EN_ROOTS["tool"], "fr-materiau": EN_ROOTS["material"], "fr-instrument": EN_ROOTS["instrument"],
    "fr-animal": EN_ROOTS["mammal"] + ["bird.n.01", "reptile.n.01"], "fr-transport": EN_ROOTS["transport"],
    "fr-animal-compagnie": EN_ROOTS["pet"], "fr-magasin": EN_ROOTS["shop"], "fr-boisson": EN_ROOTS["drink"],
    "fr-ciel": EN_ROOTS["sky"], "fr-environnement": EN_ROOTS["environment"], "fr-informatique": EN_ROOTS["tech-word"],
    "fr-litterature": EN_ROOTS["literature"], "fr-justice": EN_ROOTS["court"], "fr-ecole": EN_ROOTS["classroom"],
    "fr-chambre": ["bed.n.01", "furniture.n.01", "bedclothes.n.01", "lamp.n.02", "nightwear.n.01", "plaything.n.01"],
    "fr-noel": EN_ROOTS["christmas"], "fr-petitdej": EN_ROOTS["breakfast"], "fr-plage": EN_ROOTS["beach"],
    "fr-animal-c": ["animal.n.01"],
}
FR_EXCLUDE_WORDS = set("vin bière alcool liqueur whisky vodka rhum gin cognac champagne apéritif".split())

_FRA = None
def fr_lemmas(s):
    global _FRA
    if _FRA is None:
        _FRA = {}
        for line in open("/root/nltk_data/corpora/omw-1.4/fra/wn-data-fra.tab", encoding="utf-8"):
            p = line.rstrip("\n").split("\t")
            if len(p) >= 3 and p[1].endswith("lemma"):
                _FRA.setdefault(p[0], []).append(p[2].replace("_", " "))
    pos = "a" if s.pos() == "s" else s.pos()
    return [x.lower() for x in _FRA.get("%08d-%s" % (s.offset(), pos), []) if x == x.lower()]

def zf_fr(w):
    parts = [x for x in re.split(r"[ \-']+", w) if x]
    if not parts:
        return 0
    if len(parts) > 1:
        return min(zipf_frequency(x, "fr") for x in parts) - 0.6
    return zipf_frequency(w, "fr")

def build_fr(block=()):
    out = {}
    for pid, roots in FR_ROOTS.items():
        if not roots:
            continue
        found = set()
        for s in closure(roots):
            for w in fr_lemmas(s):
                if not re.fullmatch(r"[a-zàâäçéèêëîïôöùûüÿœæ][a-zàâäçéèêëîïôöùûüÿœæ' \-]{1,30}", w):
                    continue
                if w in FR_EXCLUDE_WORDS or w in block:
                    continue
                if zf_fr(w) < 1.5:
                    continue
                found.add(w)
        out[pid] = found
    out["fr-animal-c"] = {w for w in out.get("fr-animal-c", set()) if w.startswith("c") and " " not in w and zf_fr(w) >= 2.2}
    return {k: sorted(v) for k, v in out.items()}
