"""Generate the P-018/P-019/P-020 patch without touching storefront files.

The repo config denies SEO agents edit access to storefront/**, so this script
only READS those files and emits a unified diff under seo/patches/. A person
with edit rights applies the diff. Every replacement is checked to match
exactly once before it is used, so a silent bad patch cannot be produced.
"""

from pathlib import Path
from difflib import unified_diff

ROOT = Path(__file__).resolve().parents[2]

REPLACEMENTS = {
    "storefront/src/data/content.js": [
        (
            "  intro:\n"
            "    'Hikma Exports is the Chennai-based parent company of the separate Arees and Dahab fragrance brands and the fragrance house behind Hikma Perfumes. From Chennai, we supply alcohol-free attars, oud oils, fragrance oils, bakhoor, roll-on perfumes and perfume packaging to retailers, perfumers, distributors and export buyers in India and international markets.',\n"
            "  quickFacts: [\n",
            "  intro:\n"
            "    'Hikma Exports is the Chennai-based parent company of the separate Arees and Dahab fragrance brands and the fragrance house behind Hikma Perfumes. From Chennai, we supply alcohol-free attars, oud oils, fragrance oils, bakhoor, roll-on perfumes and perfume packaging to retailers, perfumers, distributors and export buyers in India and international markets.',\n"
            "  // P-018 — answer-first entity block for search engines and AI answers.\n"
            "  answerHeading: 'What is Hikma Exports?',\n"
            "  quickFacts: [\n",
        ),
        (
            "  introParagraphs: [\n"
            "    'Hikma Exports is based in Chennai. The company combines three decades of perfumery experience with wholesale distribution and international export support.',\n",
            "  introParagraphs: [\n"
            "    'Hikma Exports is the Chennai-based wholesale and export desk of the Arees Perfumes and Dahab fragrance brands. It supplies alcohol-free attars, oud and fragrance oils, 6ml and 8ml roll-on perfumes, bakhoor and perfume packaging to retailers, perfumers, distributors and export buyers. Its wholesale and trade identity is Hikma Perfumes.',\n",
        ),
        (
            "export const HOME_FAQS = [\n"
            "  {\n"
            "    group: 'store-orders',\n"
            "    question: 'Where is Arees Perfumes located?',\n",
            "export const HOME_FAQS = [\n"
            "  // P-019 — answer-first brand definition for search and AI answers.\n"
            "  {\n"
            "    group: 'store-orders',\n"
            "    question: 'What is Arees Perfumes?',\n"
            "    answer:\n"
            "      'Arees Perfumes is a Chennai fragrance brand under Hikma Exports, offering alcohol-free attars, oud, bakhoor and concentrated perfume oils for retail and wholesale customers. Alongside its sister brand Dahab, it supplies 8ml and 6ml roll-on attars, loose fragrance oils from 100 g, and private-label and export support.',\n"
            "  },\n"
            "  {\n"
            "    group: 'store-orders',\n"
            "    question: 'Where is Arees Perfumes located?',\n",
        ),
        (
            "  faqs: [\n"
            "    {\n"
            "      question: 'Who owns Arees Perfumes?',\n",
            "  // P-020 — clarify the distinct-but-related brands for search and AI answers.\n"
            "  relationship: {\n"
            "    heading: 'How Arees, Dahab and Hikma Exports relate',\n"
            "    paragraphs: [\n"
            "      'Arees Perfumes and Dahab are separate retail fragrance brands under Hikma Exports. Hikma Perfumes is the name used by Hikma Exports for wholesale and export supply. Arees leans bold and smoky; Dahab leans golden and floral. Both retail brands are part of the same Chennai business, serving retail customers, perfumers, gift shops and export buyers.',\n"
            "      'Each brand keeps its own identity and product pages. Hikma Exports handles loose attar and fragrance oil orders from 100 g, branded Arees and Dahab roll-on packs from 6 pieces, private-label orders and quotation-based export support. GST invoice and IEC documentation are available.',\n"
            "    ],\n"
            "  },\n"
            "  faqs: [\n"
            "    {\n"
            "      question: 'How are Arees Perfumes, Dahab and Hikma Exports related?',\n"
            "      answer:\n"
            "        'Arees Perfumes and Dahab are separate retail fragrance brands under Hikma Exports, the Chennai parent company. Hikma Perfumes is the wholesale and export identity used by Hikma Exports. All three names refer to the same Chennai business.',\n"
            "    },\n"
            "    {\n"
            "      question: 'Who owns Arees Perfumes?',\n",
        ),
    ],
    "storefront/src/pages/HikmaExports.jsx": [
        (
            "        <section className=\"hikma-intro-card\">\n"
            "          <div className=\"hikma-intro-copy\">\n"
            "            {HIKMA_EXPORTS.introParagraphs.map((paragraph) => (\n",
            "        <section className=\"hikma-intro-card\">\n"
            "          <div className=\"hikma-intro-copy\">\n"
            "            {HIKMA_EXPORTS.answerHeading && (\n"
            "              <h2>{HIKMA_EXPORTS.answerHeading}</h2>\n"
            "            )}\n"
            "            {HIKMA_EXPORTS.introParagraphs.map((paragraph) => (\n",
        ),
    ],
    "storefront/src/pages/HikmaExports.css": [
        (
            ".hikma-section h2,\n.hikma-offerings h2,\n",
            ".hikma-intro-copy h2,\n.hikma-section h2,\n.hikma-offerings h2,\n",
        ),
    ],
    "storefront/src/pages/About.jsx": [
        (
            "import { buildBreadcrumbsSchema, buildFAQSchema } from '../utils/seo'\n",
            "import { buildBreadcrumbsSchema, buildFAQSchema, buildOrganizationSchema } from '../utils/seo'\n",
        ),
        (
            "  const aboutSchema = [\n    buildBreadcrumbsSchema([\n",
            "  const aboutSchema = [\n    buildOrganizationSchema(),\n    buildBreadcrumbsSchema([\n",
        ),
        (
            "        description=\"Learn about Arees Perfumes, a Chennai fragrance brand under Hikma Exports, offering alcohol-free attars, oud and perfume oils for retail and wholesale.\"\n",
            "        description=\"Arees Perfumes and Dahab are the retail fragrance brands of Hikma Exports, with Hikma Perfumes as the wholesale and export identity from Chennai.\"\n",
        ),
        (
            "        <section className=\"about-hikma\">\n"
            "          <h2>{ABOUT.hikma.heading}</h2>\n"
            "          {ABOUT.hikma.paragraphs.map((p, i) => (\n"
            "            <p key={i}>{p}</p>\n"
            "          ))}\n"
            "          <p className=\"about-hikma-link\">\n"
            "            <Link to=\"/wholesale\">Learn more about our wholesale and export supply →</Link>\n"
            "          </p>\n"
            "        </section>\n",
            "        <section className=\"about-hikma\">\n"
            "          <h2>{ABOUT.hikma.heading}</h2>\n"
            "          {ABOUT.hikma.paragraphs.map((p, i) => (\n"
            "            <p key={i}>{p}</p>\n"
            "          ))}\n"
            "          <p className=\"about-hikma-link\">\n"
            "            <Link to=\"/wholesale\">Learn more about our wholesale and export supply →</Link>\n"
            "          </p>\n"
            "        </section>\n"
            "\n"
            "        <section className=\"about-hikma\">\n"
            "          <h2>{ABOUT.relationship.heading}</h2>\n"
            "          {ABOUT.relationship.paragraphs.map((p, i) => (\n"
            "            <p key={i}>{p}</p>\n"
            "          ))}\n"
            "          <p className=\"about-hikma-link\">\n"
            "            <Link to=\"/brand/arees\">Arees Perfumes</Link>\n"
            "            {' · '}\n"
            "            <Link to=\"/brand/dahab\">Dahab</Link>\n"
            "            {' · '}\n"
            "            <Link to=\"/hikma-exports\">Hikma Exports</Link>\n"
            "            {' · '}\n"
            "            <Link to=\"/wholesale\">Wholesale &amp; export</Link>\n"
            "          </p>\n"
            "        </section>\n",
        ),
    ],
    "storefront/src/utils/seo.js": [
        (
            "    description:\n"
            "      'Arees Perfumes is the Chennai retail fragrance brand of Hikma Exports, offering alcohol-free attars, oud, bakhoor and perfume oils for retail and wholesale.',\n"
            "    url: origin,\n",
            "    description:\n"
            "      'Arees Perfumes is the Chennai retail fragrance brand of Hikma Exports, offering alcohol-free attars, oud, bakhoor and perfume oils for retail and wholesale.',\n"
            "    disambiguatingDescription:\n"
            "      'Chennai fragrance brand for alcohol-free attars, oud, bakhoor and perfume oils, part of Hikma Exports.',\n"
            "    url: origin,\n",
        ),
        (
            "    description:\n"
            "      'Hikma Exports is a Chennai-based perfume wholesaler and exporter, and the parent company of the separate Arees and Dahab fragrance brands. Its fragrance identity, Hikma Perfumes, supplies attars, oud oils, fragrance oils, bakhoor and perfume packaging for wholesale and export.',\n"
            "    url: `${origin}/hikma-exports`,\n",
            "    description:\n"
            "      'Hikma Exports is a Chennai-based perfume wholesaler and exporter, and the parent company of the separate Arees and Dahab fragrance brands. Its fragrance identity, Hikma Perfumes, supplies attars, oud oils, fragrance oils, bakhoor and perfume packaging for wholesale and export.',\n"
            "    disambiguatingDescription:\n"
            "      'Chennai wholesale and export desk of Arees Perfumes and Dahab, supplying alcohol-free attars, oud and fragrance oils.',\n"
            "    url: `${origin}/hikma-exports`,\n",
        ),
        (
            "    description:\n"
            "      'Hikma Exports supplies alcohol-free attars, oils, roll-ons and bakhoor from Chennai. GST invoice, IEC documents and written export quotations.',\n",
            "    description:\n"
            "      'Hikma Exports is the Chennai wholesale and export desk of Arees Perfumes and Dahab, supplying attars, fragrance oils, roll-ons, bakhoor and packaging.',\n",
        ),
    ],
}

patch_parts = []
for rel, edits in REPLACEMENTS.items():
    original = (ROOT / rel).read_text(encoding="utf-8")
    updated = original
    for old, new in edits:
        count = original.count(old)
        if count != 1:
            raise SystemExit(f"ABORT {rel}: expected 1 match, found {count}: {old[:70]!r}")
        updated = updated.replace(old, new, 1)
    patch_parts.extend(
        unified_diff(
            original.splitlines(keepends=True),
            updated.splitlines(keepends=True),
            fromfile=f"a/{rel}",
            tofile=f"b/{rel}",
        )
    )

out = ROOT / "seo/patches/P-018-P-020.patch"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text("".join(patch_parts), encoding="utf-8", newline="\n")
print(f"wrote {out} ({len(patch_parts)} diff lines)")
