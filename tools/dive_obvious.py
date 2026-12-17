"""Blown Away: put the most obvious answers in the "Light breeze" tier.

build_dive.py ranks answers by how common the WORD is (wordfreq). That works for word patterns
("starts with SH") but not for categories, because many words are common for another meaning:
"date" (calendar) or "fig" came out as obvious fruits while "banana" and "strawberry" scored as
rare ones; "grenade" was an obvious French fruit.

For every category prompt whose answers come from a hand-written list (those lists are written
most-obvious-first), this script makes the first answers of that list the Light breeze tier, keeping
the tier the same size. Answers that leave the tier go to Strong gust. Nothing else changes.

Run after build_dive.py:  python3 tools/dive_obvious.py
"""
import ast, json, re, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(HERE, "build_dive.py")

# Prompts where word frequency is the right measure (lists in no particular order, or verb forms).
SKIP = {"country", "capital", "irr-past", "irr-pp", "irr-pp-adv", "fr-pays", "fr-ville", "fr-region",
        "fr-fleuve", "fr-pronom", "fr-connecteur", "fr-start-re", "fr-start-de"}

# Answers that are simply wrong for the prompt (salt is neither a herb nor a spice).
REMOVE = {"herb": {"salt"}}


def L(text):
    return [x.strip() for x in text.replace("\n", " ").split(",") if x.strip()]


def norm(w):
    return w.replace("_", " ").strip().lower()


def hand_lists():
    tree = ast.parse(open(SRC, encoding="utf-8").read())
    ns = {"L": L, "re": re, "norm": norm}
    # Upper-case constants (FARM, PETS, JOBS…): evaluate the ones that only need L / re.
    for node in tree.body:
        if isinstance(node, ast.Assign) and all(isinstance(t, ast.Name) and t.id.isupper() for t in node.targets):
            try:
                exec(compile(ast.Module([node], []), SRC, "exec"), ns)
            except Exception:
                pass
        elif isinstance(node, ast.For):
            try:
                exec(compile(ast.Module([node], []), SRC, "exec"), ns)
            except Exception:
                pass
    out = {}
    for node in tree.body:
        if not (isinstance(node, ast.Expr) and isinstance(node.value, ast.Call)):
            continue
        call = node.value
        if not (isinstance(call.func, ast.Name) and call.func.id == "add") or len(call.args) < 6:
            continue
        pid = call.args[1].value
        items = call.args[5]
        if not isinstance(items, ast.Call) or not isinstance(items.func, ast.Name):
            continue
        fn = items.func.id
        words = None
        try:
            if fn in ("S", "F"):
                words = L(ast.literal_eval(items.args[0]))
            elif fn == "scored_list":
                a = items.args[0]
                words = ast.literal_eval(a) if not isinstance(a, ast.Name) else ns.get(a.id)
            elif fn == "wn_category":
                for kw in items.keywords:
                    if kw.arg == "extra":
                        words = ast.literal_eval(kw.value)
        except Exception:
            words = None
        if words:
            out[pid] = [norm(w) for w in words]
    return out


def load(path):
    src = open(path, encoding="utf-8").read()
    m = re.search(r'(window\.ANDRONICUS_DIVE_DATA\["(\w+)"\] = )(\{.*\});?\s*$', src, re.S)
    return src, m


def fix(path, hands, report):
    src, m = load(path)
    data = json.loads(m.group(3))
    changed = 0
    for level, prompts in data.items():
        for p in prompts:
            pid = p["id"]
            if pid in REMOVE:
                for i, tier in enumerate(p["t"]):
                    p["t"][i] = [w for w in tier if w not in REMOVE[pid]]
            if pid in SKIP or pid not in hands:
                continue
            t = p["t"]
            k = len(t[0])
            if not k:
                continue
            clever = set(t[1])
            where = {}
            for i, tier in enumerate(t):
                for w in tier:
                    where.setdefault(w, i)
            top = []
            for w in hands[pid]:
                if w in where and w not in clever and w not in top:
                    top.append(w)
                if len(top) == k:
                    break
            if set(top) == set(t[0]):
                changed += pid in REMOVE
                continue
            leaving = [w for w in t[0] if w not in top]
            for w in top:
                i = where[w]
                if i != 0:
                    t[i].remove(w)
            t[0] = top
            t[2] = leaving + t[2]
            changed += 1
            report.append("%s/%s: %s  (was %s)" % (level, pid, ", ".join(top), ", ".join(leaving)))
    new = src[: m.start(3)] + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + src[m.end(3):]
    if not new.endswith("\n"):
        new += "\n"
    open(path, "w", encoding="utf-8").write(new)
    return changed


if __name__ == "__main__":
    hands = hand_lists()
    report = []
    n = 0
    for name in ("dive-data-en.js", "dive-data-fr.js"):
        n += fix(os.path.join(ROOT, name), hands, report)
    print("\n".join(report))
    print("prompts changed:", n)
