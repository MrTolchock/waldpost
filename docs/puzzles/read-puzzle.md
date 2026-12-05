# Silben zu Wörtern verbinden

[Alle Rätsel](../PUZZLE-CATALOGUE.md) · [Shared blueprint](../PUZZLE-BLUEPRINT.md)

- Stabile Rätsel-ID: `read-puzzle`
- Host: owl
- Related competence: **D.2.A.1.b** — Silben zu Wörtern verbinden
- Difficulty: 28 Bildwörter; zwei bis drei Silben; ein Ablenker
- Waldpost-Stufe: Stufe 1.2–1.3 (Lesen und Verstehen); Regel: Zwei Silben: 1.2; drei Silben: 1.3; Verteilung: 1.2 × 22, 1.3 × 6
- Pool: 28 Aufgaben; eine Runde enthält fünf.
- Review: solve every unconfirmed iteration to approve it; × rejects with an optional note. The puzzle is released when all current iterations passed. Exact per-iteration revisions gate release; only affected iterations require review after changes.

## Mapping to the blueprint

| Contract | Implementation |
| --- | --- |
| Picture roles | Drawn woodland subjects; painted host/companions; SVG geometry and tracing |
| Shared page | Waldbuch paper, host, Andika, five progress leaves |
| Child access | Only the character on the current letter; parent-controlled journey limit |
| Guidance | The written rule only; nothing is read aloud, no hints or next-task button |
| Sound | Enabled button clicks, success/retry, mute respected |
| Round | Five distinct sampled iterations; saved questions/partial work |
| Ending | 900 ms correct feedback, then 2.2 s celebration; reduced motion |
| Review | Production-sized open-item queue; solve to approve, × to reject, final celebration; written rule and revision gate |

## Alle Aufgaben

| Stabile Aufgaben-ID | Inhalt / Konfiguration | Expected answer or solution | Stufe |
| --- | --- | --- | --- |
| `read-puzzle/word-0` | Hase — Hase | "Hase" | 1.2 |
| `read-puzzle/word-1` | Biber — Biber | "Biber" | 1.2 |
| `read-puzzle/word-2` | Igel — Igel | "Igel" | 1.2 |
| `read-puzzle/word-3` | Feder — Feder | "Feder" | 1.2 |
| `read-puzzle/word-4` | Rose — Rose | "Rose" | 1.2 |
| `read-puzzle/word-5` | Lupe — Lupe | "Lupe" | 1.2 |
| `read-puzzle/word-6` | Blume — Blume | "Blume" | 1.2 |
| `read-puzzle/word-7` | Tanne — Tanne | "Tanne" | 1.2 |
| `read-puzzle/word-8` | Apfel — Apfel | "Apfel" | 1.2 |
| `read-puzzle/word-9` | Raupe — Raupe | "Raupe" | 1.2 |
| `read-puzzle/word-10` | Beere — Beere | "Beere" | 1.2 |
| `read-puzzle/word-11` | Biene — Biene | "Biene" | 1.2 |
| `read-puzzle/word-19` | Sonne — Sonne | "Sonne" | 1.2 |
| `read-puzzle/word-20` | Schmetterling — Schmetterling | "Schmetterling" | 1.3 |
| `read-puzzle/word-21` | Ameise — Ameise | "Ameise" | 1.3 |
| `read-puzzle/word-22` | Banane — Banane | "Banane" | 1.3 |
| `read-puzzle/word-23` | Tomate — Tomate | "Tomate" | 1.3 |
| `read-puzzle/word-24` | Kamera — Kamera | "Kamera" | 1.3 |
| `read-puzzle/word-25` | Nadel — Nadel | "Nadel" | 1.2 |
| `read-puzzle/word-26` | Gabel — Gabel | "Gabel" | 1.2 |
| `read-puzzle/word-27` | Glocke — Glocke | "Glocke" | 1.2 |
| `read-puzzle/word-28` | Karotte — Karotte | "Karotte" | 1.3 |
| `read-puzzle/word-29` | Wolke — Wolke | "Wolke" | 1.2 |
| `read-puzzle/word-30` | Schaufel — Schaufel | "Schaufel" | 1.2 |
| `read-puzzle/word-31` | Kuchen — Kuchen | "Kuchen" | 1.2 |
| `read-puzzle/word-32` | Regen — Regen | "Regen" | 1.2 |
| `read-puzzle/word-33` | Vogel — Vogel | "Vogel" | 1.2 |
| `read-puzzle/word-34` | Schnecke — Schnecke | "Schnecke" | 1.2 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "read-puzzle/word-0",
    "label": "Hase",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Hase",
      "picture": "hare-sit",
      "parts": [
        "Ha",
        "se"
      ],
      "chips": [
        "Ha",
        "se",
        "ho"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Hase"
    }
  },
  {
    "id": "read-puzzle/word-1",
    "label": "Biber",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Biber",
      "picture": "beaver",
      "parts": [
        "Bi",
        "ber"
      ],
      "chips": [
        "Bi",
        "ber",
        "bo"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Biber"
    }
  },
  {
    "id": "read-puzzle/word-2",
    "label": "Igel",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Igel",
      "picture": "hedgehog",
      "parts": [
        "I",
        "gel"
      ],
      "chips": [
        "I",
        "gel",
        "gal"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Igel"
    }
  },
  {
    "id": "read-puzzle/word-3",
    "label": "Feder",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Feder",
      "picture": "forest-feather",
      "parts": [
        "Fe",
        "der"
      ],
      "chips": [
        "Fe",
        "der",
        "fa"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Feder"
    }
  },
  {
    "id": "read-puzzle/word-4",
    "label": "Rose",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Rose",
      "picture": "forest-rose",
      "parts": [
        "Ro",
        "se"
      ],
      "chips": [
        "Ro",
        "se",
        "ra"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Rose"
    }
  },
  {
    "id": "read-puzzle/word-5",
    "label": "Lupe",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Lupe",
      "picture": "magnifier",
      "parts": [
        "Lu",
        "pe"
      ],
      "chips": [
        "Lu",
        "pe",
        "li"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Lupe"
    }
  },
  {
    "id": "read-puzzle/word-6",
    "label": "Blume",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Blume",
      "picture": "forest-flower",
      "parts": [
        "Blu",
        "me"
      ],
      "chips": [
        "Blu",
        "me",
        "bla"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Blume"
    }
  },
  {
    "id": "read-puzzle/word-7",
    "label": "Tanne",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Tanne",
      "picture": "forest-fir",
      "parts": [
        "Tan",
        "ne"
      ],
      "chips": [
        "Tan",
        "ne",
        "ton"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Tanne"
    }
  },
  {
    "id": "read-puzzle/word-8",
    "label": "Apfel",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Apfel",
      "picture": "forest-apple",
      "parts": [
        "Ap",
        "fel"
      ],
      "chips": [
        "Ap",
        "fel",
        "op"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Apfel"
    }
  },
  {
    "id": "read-puzzle/word-9",
    "label": "Raupe",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Raupe",
      "picture": "caterpillar",
      "parts": [
        "Rau",
        "pe"
      ],
      "chips": [
        "Rau",
        "pe",
        "rei"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Raupe"
    }
  },
  {
    "id": "read-puzzle/word-10",
    "label": "Beere",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Beere",
      "picture": "forest-berry",
      "parts": [
        "Bee",
        "re"
      ],
      "chips": [
        "Bee",
        "re",
        "bie"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Beere"
    }
  },
  {
    "id": "read-puzzle/word-11",
    "label": "Biene",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Biene",
      "picture": "bee",
      "parts": [
        "Bie",
        "ne"
      ],
      "chips": [
        "Bie",
        "ne",
        "ba"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Biene"
    }
  },
  {
    "id": "read-puzzle/word-19",
    "label": "Sonne",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Sonne",
      "picture": "sun",
      "parts": [
        "Son",
        "ne"
      ],
      "chips": [
        "Son",
        "ne",
        "sen"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Sonne"
    }
  },
  {
    "id": "read-puzzle/word-20",
    "label": "Schmetterling",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Schmetterling",
      "picture": "butterfly",
      "parts": [
        "Schmet",
        "ter",
        "ling"
      ],
      "chips": [
        "Schmet",
        "ter",
        "ling",
        "lang"
      ],
      "order": [
        0,
        1,
        2,
        3
      ],
      "answer": "Schmetterling"
    }
  },
  {
    "id": "read-puzzle/word-21",
    "label": "Ameise",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Ameise",
      "picture": "ant",
      "parts": [
        "A",
        "mei",
        "se"
      ],
      "chips": [
        "A",
        "mei",
        "se",
        "mau"
      ],
      "order": [
        0,
        1,
        2,
        3
      ],
      "answer": "Ameise"
    }
  },
  {
    "id": "read-puzzle/word-22",
    "label": "Banane",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Banane",
      "picture": "banana",
      "parts": [
        "Ba",
        "na",
        "ne"
      ],
      "chips": [
        "Ba",
        "na",
        "ne",
        "no"
      ],
      "order": [
        0,
        1,
        2,
        3
      ],
      "answer": "Banane"
    }
  },
  {
    "id": "read-puzzle/word-23",
    "label": "Tomate",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Tomate",
      "picture": "tomato",
      "parts": [
        "To",
        "ma",
        "te"
      ],
      "chips": [
        "To",
        "ma",
        "te",
        "lo"
      ],
      "order": [
        0,
        1,
        2,
        3
      ],
      "answer": "Tomate"
    }
  },
  {
    "id": "read-puzzle/word-24",
    "label": "Kamera",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Kamera",
      "picture": "camera",
      "parts": [
        "Ka",
        "me",
        "ra"
      ],
      "chips": [
        "Ka",
        "me",
        "ra",
        "mo"
      ],
      "order": [
        0,
        1,
        2,
        3
      ],
      "answer": "Kamera"
    }
  },
  {
    "id": "read-puzzle/word-25",
    "label": "Nadel",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Nadel",
      "picture": "needle",
      "parts": [
        "Na",
        "del"
      ],
      "chips": [
        "Na",
        "del",
        "dal"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Nadel"
    }
  },
  {
    "id": "read-puzzle/word-26",
    "label": "Gabel",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Gabel",
      "picture": "fork",
      "parts": [
        "Ga",
        "bel"
      ],
      "chips": [
        "Ga",
        "bel",
        "bal"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Gabel"
    }
  },
  {
    "id": "read-puzzle/word-27",
    "label": "Glocke",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Glocke",
      "picture": "bell",
      "parts": [
        "Glo",
        "cke"
      ],
      "chips": [
        "Glo",
        "cke",
        "gla"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Glocke"
    }
  },
  {
    "id": "read-puzzle/word-28",
    "label": "Karotte",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Karotte",
      "picture": "carrot",
      "parts": [
        "Ka",
        "rot",
        "te"
      ],
      "chips": [
        "Ka",
        "rot",
        "te",
        "rat"
      ],
      "order": [
        0,
        1,
        2,
        3
      ],
      "answer": "Karotte"
    }
  },
  {
    "id": "read-puzzle/word-29",
    "label": "Wolke",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Wolke",
      "picture": "cloud",
      "parts": [
        "Wol",
        "ke"
      ],
      "chips": [
        "Wol",
        "ke",
        "wal"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Wolke"
    }
  },
  {
    "id": "read-puzzle/word-30",
    "label": "Schaufel",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Schaufel",
      "picture": "spade",
      "parts": [
        "Schau",
        "fel"
      ],
      "chips": [
        "Schau",
        "fel",
        "schei"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Schaufel"
    }
  },
  {
    "id": "read-puzzle/word-31",
    "label": "Kuchen",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Kuchen",
      "picture": "cake",
      "parts": [
        "Ku",
        "chen"
      ],
      "chips": [
        "Ku",
        "chen",
        "ko"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Kuchen"
    }
  },
  {
    "id": "read-puzzle/word-32",
    "label": "Regen",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Regen",
      "picture": "rain",
      "parts": [
        "Re",
        "gen"
      ],
      "chips": [
        "Re",
        "gen",
        "ro"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Regen"
    }
  },
  {
    "id": "read-puzzle/word-33",
    "label": "Vogel",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Vogel",
      "picture": "bird-sit",
      "parts": [
        "Vo",
        "gel"
      ],
      "chips": [
        "Vo",
        "gel",
        "va"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Vogel"
    }
  },
  {
    "id": "read-puzzle/word-34",
    "label": "Schnecke",
    "question": {
      "kind": "syllables",
      "prompt": "Setze das Wort aus Silben zusammen.",
      "word": "Schnecke",
      "picture": "snail",
      "parts": [
        "Schne",
        "cke"
      ],
      "chips": [
        "Schne",
        "cke",
        "schna"
      ],
      "order": [
        0,
        1,
        2
      ],
      "answer": "Schnecke"
    }
  }
]
```
