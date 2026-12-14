"""Generate a local-only patch for the approved AEO-008 answer block."""
from pathlib import Path
from difflib import unified_diff

ROOT = Path(__file__).resolve().parents[2]
REL = "storefront/src/data/guides.js"
OLD = (
    "        heading: 'What Is Bakhoor?',\n"
    "        paragraphs: [\n"
    "          'The Arees bakhoor range has six 50g scents:"
)
NEW = (
    "        heading: 'What Is Bakhoor?',\n"
    "        paragraphs: [\n"
    "          'Arees Bakhoor is a 50 g incense range of six scents, namely Ameer Al Oudh, Bait Al Oud, Bait Alzawaj, Ad Dawli, Jannathul Firdous and Noora, and the fragrance book records no alcohol-free confirmation for these products.',\n"
    "          'The Arees bakhoor range has six 50g scents:"
)

original = (ROOT / REL).read_text(encoding="utf-8")
if original.count(OLD) != 1:
    raise SystemExit(f"ABORT: expected 1 anchor, found {original.count(OLD)}")
updated = original.replace(OLD, NEW, 1)
patch = list(unified_diff(original.splitlines(keepends=True), updated.splitlines(keepends=True),
                          fromfile=f"a/{REL}", tofile=f"b/{REL}"))
out = ROOT / "seo/patches/aeo-bakhoor-answer.patch"
out.write_text("".join(patch), encoding="utf-8", newline="\n")
print(f"wrote {out} ({len(patch)} diff lines)")
