"""Generate a local-only patch for GEO-009 / owned sameAs links.

Reads current storefront files, verifies every replacement matches the expected
number of times, and writes a unified diff to seo/patches/. It never edits the
storefront and is safe to run repeatedly.
"""
from pathlib import Path
from difflib import unified_diff

ROOT = Path(__file__).resolve().parents[2]

OWNED = [
    "https://www.instagram.com/hikma_exports/",
    "https://www.linkedin.com/in/hikmaexports-wholeseler-of-arees-dahab-brands-perfume-makers/",
    "https://www.reddit.com/user/Hikma-Exports775/",
    "https://www.facebook.com/p/Arees-perfumes-100063628376890",
]


def js_list(indent: str, place: str) -> str:
    lines = [f"{indent}{place},"] + [f"{indent}'{u}'," for u in OWNED]
    return "\n".join(lines)


REPLACEMENTS = {
    "storefront/src/data/content.js": [
        (
            "    { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/aree___s?igsh=a2sxMHk4NzN2bDdo' },",
            "    { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/hikma_exports/' },",
            1,
        ),
        (
            "  sameAs: [\n    WHOLESALE_CONTACT.googleMapsUrl,\n    'https://www.instagram.com/hikma_exports/',\n    BUSINESS.socialByKey('instagram').href,\n  ],",
            "  sameAs: [\n    WHOLESALE_CONTACT.googleMapsUrl,\n"
            + "\n".join(f"    '{u}'," for u in OWNED)
            + "\n  ],",
            1,
        ),
    ],
    "storefront/src/utils/seo.js": [
        (
            "function cleanProfileUrl(value) {\n  if (!value) return ''\n  return String(value).split('?')[0].split('#')[0]\n}\n\n",
            "",
            1,
        ),
        (
            "function localBusinessSameAs() {\n  return [\n    BUSINESS.googlePlaceUrl,\n    cleanProfileUrl(BUSINESS.socialByKey('instagram')?.href),\n  ].filter(Boolean)\n}",
            "function localBusinessSameAs() {\n  return [\n"
            + js_list("    ", "BUSINESS.googlePlaceUrl")
            + "\n  ].filter(Boolean)\n}",
            1,
        ),
        (
            "function organizationSameAs() {\n  return [\n    BUSINESS.googlePlaceUrl,\n    cleanProfileUrl(BUSINESS.socialByKey('instagram')?.href),\n  ].filter(Boolean)\n}",
            "function organizationSameAs() {\n  return [\n"
            + js_list("    ", "BUSINESS.googlePlaceUrl")
            + "\n  ].filter(Boolean)\n}",
            1,
        ),
    ],
    "storefront/src/utils/seo.test.js": [
        (
            "      expect(schema.sameAs).toContain('https://www.instagram.com/aree___s')",
            "      expect(schema.sameAs).toContain('https://www.instagram.com/hikma_exports/')",
            2,
        ),
        (
            "      expect(schema.sameAs.join(' ')).not.toContain('linkedin')",
            "      expect(schema.sameAs).toContain('https://www.linkedin.com/in/hikmaexports-wholeseler-of-arees-dahab-brands-perfume-makers/')",
            2,
        ),
    ],
    "storefront/index.html": [
        (
            '"https://www.instagram.com/aree___s"',
            '"https://www.instagram.com/hikma_exports/"',
            2,
        ),
        (
            '"sameAs":["https://www.google.com/maps/place/?q=place_id:ChIJa5hHrcdvUjoRdEjj7LYXrvs","https://www.instagram.com/hikma_exports/"]',
            '"sameAs":["https://www.google.com/maps/place/?q=place_id:ChIJa5hHrcdvUjoRdEjj7LYXrvs",'
            + ",".join(f'"{u}"' for u in OWNED)
            + "]",
            2,
        ),
    ],
}

parts = []
for rel, edits in REPLACEMENTS.items():
    original = (ROOT / rel).read_text(encoding="utf-8")
    updated = original
    for old, new, expected in edits:
        count = updated.count(old)
        if count != expected:
            raise SystemExit(f"ABORT {rel}: expected {expected} matches, found {count}: {old[:70]!r}")
        updated = updated.replace(old, new)
    parts.extend(unified_diff(original.splitlines(keepends=True), updated.splitlines(keepends=True),
                              fromfile=f"a/{rel}", tofile=f"b/{rel}"))

out = ROOT / "seo/patches/sameas-owned-profiles.patch"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text("".join(parts), encoding="utf-8", newline="\n")
print(f"wrote {out} ({len(parts)} diff lines)")
