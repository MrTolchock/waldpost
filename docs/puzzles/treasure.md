# Gegenstände merken

[Alle Rätsel](../PUZZLE-CATALOGUE.md) · [Shared blueprint](../PUZZLE-BLUEPRINT.md)

- Stabile Rätsel-ID: `treasure`
- Host: hedgehog
- Related competence: **Optionale Gedächtnisübung** — Gegenstände wiedererkennen
- Difficulty: 3–6 Dinge auf der Liste des Igels, als Bilder oder Wörter, auch mit Anzahl oder einer Änderung; aus 6–14 Dingen auf dem Moos; kein Zeitlimit
- Waldpost-Stufe: Merkstufe 1–3 (Denken und Merken); Regel: Drei oder vier Dinge oder Wörter: Merkstufe 1; fünf, oder vier mit einer Änderung: Merkstufe 2; sechs, fünf mit einer Änderung, oder drei Sorten mit Anzahl: Merkstufe 3; Verteilung: M1 × 12, M2 × 12, M3 × 8
- Pool: 32 Aufgaben; eine Runde enthält fünf.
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
| `treasure/0-0` | Pilz, Feder, Schlüssel — Merke dir die drei Dinge. | ["Pilz","Feder","Schlüssel"] | M1 |
| `treasure/0-1` | Zapfen, Apfel, Ball — Merke dir die drei Dinge. | ["Zapfen","Apfel","Ball"] | M1 |
| `treasure/0-2` | Schneckenhaus, Blatt, Glocke — Merke dir die drei Dinge. | ["Schneckenhaus","Blatt","Glocke"] | M1 |
| `treasure/0-3` | Tasse, Banane, Ast — Merke dir die drei Dinge. | ["Tasse","Banane","Ast"] | M1 |
| `treasure/1-0` | Karotte, Gänseblümchen, Pilz, Stein — Merke dir die vier Dinge. | ["Karotte","Gänseblümchen","Pilz","Stein"] | M1 |
| `treasure/1-1` | Feder, Zapfen, Erdbeere, Schneckenhaus — Merke dir die vier Dinge. | ["Feder","Zapfen","Erdbeere","Schneckenhaus"] | M1 |
| `treasure/1-2` | Ast, Schlüssel, Tasse, Blatt — Merke dir die vier Dinge. | ["Ast","Schlüssel","Tasse","Blatt"] | M1 |
| `treasure/1-3` | Ball, Stein, Glocke, Pilz — Merke dir die vier Dinge. | ["Ball","Stein","Glocke","Pilz"] | M1 |
| `treasure/2-0` | Feder, Stein, Tasse, Ast — Lies die Liste und merke sie dir. | ["Feder","Stein","Tasse","Ast"] | M1 |
| `treasure/2-1` | Pilz, Karotte, Blatt, Zapfen — Lies die Liste und merke sie dir. | ["Pilz","Karotte","Blatt","Zapfen"] | M1 |
| `treasure/2-2` | Apfel, Ast, Ball, Stein — Lies die Liste und merke sie dir. | ["Apfel","Ast","Ball","Stein"] | M1 |
| `treasure/2-3` | Glocke, Feder, Pilz, Blatt — Lies die Liste und merke sie dir. | ["Glocke","Feder","Pilz","Blatt"] | M1 |
| `treasure/3-0` | Zapfen, Tasse, Blatt, Schneckenhaus, Banane — Merke dir die fünf Dinge. | ["Zapfen","Tasse","Blatt","Schneckenhaus","Banane"] | M2 |
| `treasure/3-1` | Pilz, Apfel, Feder, Stein, Schlüssel — Merke dir die fünf Dinge. | ["Pilz","Apfel","Feder","Stein","Schlüssel"] | M2 |
| `treasure/3-2` | Karotte, Glocke, Ast, Gänseblümchen, Zapfen — Merke dir die fünf Dinge. | ["Karotte","Glocke","Ast","Gänseblümchen","Zapfen"] | M2 |
| `treasure/3-3` | Schneckenhaus, Ball, Pilz, Erdbeere, Feder — Merke dir die fünf Dinge. | ["Schneckenhaus","Ball","Pilz","Erdbeere","Feder"] | M2 |
| `treasure/4-0` | Stein, Blatt, Banane, Feder, Ast — Lies die Liste und merke sie dir. | ["Stein","Blatt","Banane","Feder","Ast"] | M2 |
| `treasure/4-1` | Tasse, Pilz, Zapfen, Schlüssel, Apfel — Lies die Liste und merke sie dir. | ["Tasse","Pilz","Zapfen","Schlüssel","Apfel"] | M2 |
| `treasure/4-2` | Feder, Schneckenhaus, Stein, Ball, Karotte — Lies die Liste und merke sie dir. | ["Feder","Schneckenhaus","Stein","Ball","Karotte"] | M2 |
| `treasure/4-3` | Ast, Glocke, Blatt, Erdbeere, Zapfen — Lies die Liste und merke sie dir. | ["Ast","Glocke","Blatt","Erdbeere","Zapfen"] | M2 |
| `treasure/5-0` | Blatt, Ast, Karotte, Pilz (statt Karotte: Banane) — Merke dir die vier Dinge. | ["Blatt","Ast","Banane","Pilz"] | M2 |
| `treasure/5-1` | Erdbeere, Stein, Zapfen, Schneckenhaus (statt Erdbeere: Glocke) — Merke dir die vier Dinge. | ["Glocke","Stein","Zapfen","Schneckenhaus"] | M2 |
| `treasure/5-2` | Pilz, Feder, Gänseblümchen, Schlüssel (statt Feder: Karotte) — Merke dir die vier Dinge. | ["Pilz","Karotte","Gänseblümchen","Schlüssel"] | M2 |
| `treasure/5-3` | Tasse, Zapfen, Ball, Stein (statt Tasse: Glocke) — Merke dir die vier Dinge. | ["Glocke","Zapfen","Ball","Stein"] | M2 |
| `treasure/6-0` | 2 Zapfen, 3 Äpfel, 1 Pilz — Lies die Liste und merke sie dir. | ["Zapfen","Zapfen","Apfel","Apfel","Apfel","Pilz"] | M3 |
| `treasure/6-1` | 1 Stein, 2 Karotten, 3 Federn — Lies die Liste und merke sie dir. | ["Stein","Karotte","Karotte","Feder","Feder","Feder"] | M3 |
| `treasure/6-2` | 3 Bälle, 1 Blatt, 2 Äste — Lies die Liste und merke sie dir. | ["Ball","Ball","Ball","Blatt","Ast","Ast"] | M3 |
| `treasure/6-3` | 2 Pilze, 1 Banane, 3 Steine — Lies die Liste und merke sie dir. | ["Pilz","Pilz","Banane","Stein","Stein","Stein"] | M3 |
| `treasure/7-0` | Feder, Pilz, Tasse, Banane, Schneckenhaus, Ast — Merke dir die sechs Dinge. | ["Feder","Pilz","Tasse","Banane","Schneckenhaus","Ast"] | M3 |
| `treasure/7-1` | Schlüssel, Stein, Zapfen, Gänseblümchen, Ball, Blatt — Merke dir die sechs Dinge. | ["Schlüssel","Stein","Zapfen","Gänseblümchen","Ball","Blatt"] | M3 |
| `treasure/7-2` | Apfel, Stein, Blatt, Feder, Zapfen (statt Feder: Tasse) — Lies die Liste und merke sie dir. | ["Apfel","Stein","Blatt","Tasse","Zapfen"] | M3 |
| `treasure/7-3` | Pilz, Ast, Glocke, Schneckenhaus, Karotte (statt Glocke: Banane) — Lies die Liste und merke sie dir. | ["Pilz","Ast","Banane","Schneckenhaus","Karotte"] | M3 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "treasure/0-0",
    "label": "Pilz, Feder, Schlüssel",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die drei Dinge.",
      "list": [
        "Pilz",
        "Feder",
        "Schlüssel"
      ],
      "bank": [
        [
          "Feder",
          "Pilz",
          "Banane"
        ],
        [
          "Karotte",
          "Schlüssel",
          "Schneckenhaus"
        ]
      ],
      "answer": [
        "Pilz",
        "Feder",
        "Schlüssel"
      ]
    }
  },
  {
    "id": "treasure/0-1",
    "label": "Zapfen, Apfel, Ball",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die drei Dinge.",
      "list": [
        "Zapfen",
        "Apfel",
        "Ball"
      ],
      "bank": [
        [
          "Pilz",
          "Ast",
          "Ball"
        ],
        [
          "Glocke",
          "Zapfen",
          "Apfel"
        ]
      ],
      "answer": [
        "Zapfen",
        "Apfel",
        "Ball"
      ]
    }
  },
  {
    "id": "treasure/0-2",
    "label": "Schneckenhaus, Blatt, Glocke",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die drei Dinge.",
      "list": [
        "Schneckenhaus",
        "Blatt",
        "Glocke"
      ],
      "bank": [
        [
          "Ball",
          "Schneckenhaus",
          "Glocke"
        ],
        [
          "Tasse",
          "Zapfen",
          "Blatt"
        ]
      ],
      "answer": [
        "Schneckenhaus",
        "Blatt",
        "Glocke"
      ]
    }
  },
  {
    "id": "treasure/0-3",
    "label": "Tasse, Banane, Ast",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die drei Dinge.",
      "list": [
        "Tasse",
        "Banane",
        "Ast"
      ],
      "bank": [
        [
          "Ast",
          "Schlüssel",
          "Banane"
        ],
        [
          "Gänseblümchen",
          "Karotte",
          "Tasse"
        ]
      ],
      "answer": [
        "Tasse",
        "Banane",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/1-0",
    "label": "Karotte, Gänseblümchen, Pilz, Stein",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Karotte",
        "Gänseblümchen",
        "Pilz",
        "Stein"
      ],
      "bank": [
        [
          "Pilz",
          "Zapfen",
          "Schneckenhaus",
          "Gänseblümchen"
        ],
        [
          "Stein",
          "Karotte",
          "Ast",
          "Apfel"
        ]
      ],
      "answer": [
        "Karotte",
        "Gänseblümchen",
        "Pilz",
        "Stein"
      ]
    }
  },
  {
    "id": "treasure/1-1",
    "label": "Feder, Zapfen, Erdbeere, Schneckenhaus",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Feder",
        "Zapfen",
        "Erdbeere",
        "Schneckenhaus"
      ],
      "bank": [
        [
          "Erdbeere",
          "Feder",
          "Zapfen",
          "Pilz"
        ],
        [
          "Ast",
          "Schneckenhaus",
          "Karotte",
          "Stein"
        ]
      ],
      "answer": [
        "Feder",
        "Zapfen",
        "Erdbeere",
        "Schneckenhaus"
      ]
    }
  },
  {
    "id": "treasure/1-2",
    "label": "Ast, Schlüssel, Tasse, Blatt",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Ast",
        "Schlüssel",
        "Tasse",
        "Blatt"
      ],
      "bank": [
        [
          "Schneckenhaus",
          "Blatt",
          "Ast",
          "Schlüssel"
        ],
        [
          "Tasse",
          "Glocke",
          "Pilz",
          "Feder"
        ]
      ],
      "answer": [
        "Ast",
        "Schlüssel",
        "Tasse",
        "Blatt"
      ]
    }
  },
  {
    "id": "treasure/1-3",
    "label": "Ball, Stein, Glocke, Pilz",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Ball",
        "Stein",
        "Glocke",
        "Pilz"
      ],
      "bank": [
        [
          "Glocke",
          "Ast",
          "Stein",
          "Pilz"
        ],
        [
          "Schneckenhaus",
          "Karotte",
          "Ball",
          "Gänseblümchen"
        ]
      ],
      "answer": [
        "Ball",
        "Stein",
        "Glocke",
        "Pilz"
      ]
    }
  },
  {
    "id": "treasure/2-0",
    "label": "Feder, Stein, Tasse, Ast",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Feder",
        "Stein",
        "Tasse",
        "Ast"
      ],
      "lines": [
        "Feder",
        "Stein",
        "Tasse",
        "Ast"
      ],
      "bank": [
        [
          "Stein",
          "Schneckenhaus",
          "Zapfen",
          "Ast"
        ],
        [
          "Feder",
          "Glocke",
          "Tasse",
          "Karotte"
        ]
      ],
      "answer": [
        "Feder",
        "Stein",
        "Tasse",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/2-1",
    "label": "Pilz, Karotte, Blatt, Zapfen",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Pilz",
        "Karotte",
        "Blatt",
        "Zapfen"
      ],
      "lines": [
        "Pilz",
        "Karotte",
        "Blatt",
        "Zapfen"
      ],
      "bank": [
        [
          "Karotte",
          "Schlüssel",
          "Feder",
          "Glocke"
        ],
        [
          "Pilz",
          "Zapfen",
          "Blatt",
          "Erdbeere"
        ]
      ],
      "answer": [
        "Pilz",
        "Karotte",
        "Blatt",
        "Zapfen"
      ]
    }
  },
  {
    "id": "treasure/2-2",
    "label": "Apfel, Ast, Ball, Stein",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Apfel",
        "Ast",
        "Ball",
        "Stein"
      ],
      "lines": [
        "Apfel",
        "Ast",
        "Ball",
        "Stein"
      ],
      "bank": [
        [
          "Tasse",
          "Stein",
          "Schneckenhaus",
          "Ast"
        ],
        [
          "Karotte",
          "Ball",
          "Feder",
          "Apfel"
        ]
      ],
      "answer": [
        "Apfel",
        "Ast",
        "Ball",
        "Stein"
      ]
    }
  },
  {
    "id": "treasure/2-3",
    "label": "Glocke, Feder, Pilz, Blatt",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Glocke",
        "Feder",
        "Pilz",
        "Blatt"
      ],
      "lines": [
        "Glocke",
        "Feder",
        "Pilz",
        "Blatt"
      ],
      "bank": [
        [
          "Glocke",
          "Gänseblümchen",
          "Karotte",
          "Feder"
        ],
        [
          "Zapfen",
          "Pilz",
          "Ball",
          "Blatt"
        ]
      ],
      "answer": [
        "Glocke",
        "Feder",
        "Pilz",
        "Blatt"
      ]
    }
  },
  {
    "id": "treasure/3-0",
    "label": "Zapfen, Tasse, Blatt, Schneckenhaus, Banane",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die fünf Dinge.",
      "list": [
        "Zapfen",
        "Tasse",
        "Blatt",
        "Schneckenhaus",
        "Banane"
      ],
      "bank": [
        [
          "Zapfen",
          "Banane",
          "Schneckenhaus",
          "Tasse",
          "Stein"
        ],
        [
          "Ast",
          "Pilz",
          "Blatt",
          "Apfel",
          "Schlüssel"
        ]
      ],
      "answer": [
        "Zapfen",
        "Tasse",
        "Blatt",
        "Schneckenhaus",
        "Banane"
      ]
    }
  },
  {
    "id": "treasure/3-1",
    "label": "Pilz, Apfel, Feder, Stein, Schlüssel",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die fünf Dinge.",
      "list": [
        "Pilz",
        "Apfel",
        "Feder",
        "Stein",
        "Schlüssel"
      ],
      "bank": [
        [
          "Ball",
          "Stein",
          "Pilz",
          "Karotte",
          "Apfel"
        ],
        [
          "Schlüssel",
          "Feder",
          "Banane",
          "Schneckenhaus",
          "Ast"
        ]
      ],
      "answer": [
        "Pilz",
        "Apfel",
        "Feder",
        "Stein",
        "Schlüssel"
      ]
    }
  },
  {
    "id": "treasure/3-2",
    "label": "Karotte, Glocke, Ast, Gänseblümchen, Zapfen",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die fünf Dinge.",
      "list": [
        "Karotte",
        "Glocke",
        "Ast",
        "Gänseblümchen",
        "Zapfen"
      ],
      "bank": [
        [
          "Ast",
          "Zapfen",
          "Gänseblümchen",
          "Schneckenhaus",
          "Karotte"
        ],
        [
          "Feder",
          "Pilz",
          "Stein",
          "Glocke",
          "Ball"
        ]
      ],
      "answer": [
        "Karotte",
        "Glocke",
        "Ast",
        "Gänseblümchen",
        "Zapfen"
      ]
    }
  },
  {
    "id": "treasure/3-3",
    "label": "Schneckenhaus, Ball, Pilz, Erdbeere, Feder",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die fünf Dinge.",
      "list": [
        "Schneckenhaus",
        "Ball",
        "Pilz",
        "Erdbeere",
        "Feder"
      ],
      "bank": [
        [
          "Ast",
          "Erdbeere",
          "Pilz",
          "Blatt",
          "Ball"
        ],
        [
          "Schneckenhaus",
          "Zapfen",
          "Tasse",
          "Karotte",
          "Feder"
        ]
      ],
      "answer": [
        "Schneckenhaus",
        "Ball",
        "Pilz",
        "Erdbeere",
        "Feder"
      ]
    }
  },
  {
    "id": "treasure/4-0",
    "label": "Stein, Blatt, Banane, Feder, Ast",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Stein",
        "Blatt",
        "Banane",
        "Feder",
        "Ast"
      ],
      "lines": [
        "Stein",
        "Blatt",
        "Banane",
        "Feder",
        "Ast"
      ],
      "bank": [
        [
          "Pilz",
          "Zapfen",
          "Ball",
          "Blatt",
          "Karotte"
        ],
        [
          "Feder",
          "Banane",
          "Ast",
          "Schlüssel",
          "Stein"
        ]
      ],
      "answer": [
        "Stein",
        "Blatt",
        "Banane",
        "Feder",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/4-1",
    "label": "Tasse, Pilz, Zapfen, Schlüssel, Apfel",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Tasse",
        "Pilz",
        "Zapfen",
        "Schlüssel",
        "Apfel"
      ],
      "lines": [
        "Tasse",
        "Pilz",
        "Zapfen",
        "Schlüssel",
        "Apfel"
      ],
      "bank": [
        [
          "Schneckenhaus",
          "Zapfen",
          "Schlüssel",
          "Pilz",
          "Gänseblümchen"
        ],
        [
          "Stein",
          "Karotte",
          "Apfel",
          "Feder",
          "Tasse"
        ]
      ],
      "answer": [
        "Tasse",
        "Pilz",
        "Zapfen",
        "Schlüssel",
        "Apfel"
      ]
    }
  },
  {
    "id": "treasure/4-2",
    "label": "Feder, Schneckenhaus, Stein, Ball, Karotte",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Feder",
        "Schneckenhaus",
        "Stein",
        "Ball",
        "Karotte"
      ],
      "lines": [
        "Feder",
        "Schneckenhaus",
        "Stein",
        "Ball",
        "Karotte"
      ],
      "bank": [
        [
          "Glocke",
          "Ball",
          "Feder",
          "Banane",
          "Ast"
        ],
        [
          "Schlüssel",
          "Blatt",
          "Schneckenhaus",
          "Stein",
          "Karotte"
        ]
      ],
      "answer": [
        "Feder",
        "Schneckenhaus",
        "Stein",
        "Ball",
        "Karotte"
      ]
    }
  },
  {
    "id": "treasure/4-3",
    "label": "Ast, Glocke, Blatt, Erdbeere, Zapfen",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Ast",
        "Glocke",
        "Blatt",
        "Erdbeere",
        "Zapfen"
      ],
      "lines": [
        "Ast",
        "Glocke",
        "Blatt",
        "Erdbeere",
        "Zapfen"
      ],
      "bank": [
        [
          "Stein",
          "Blatt",
          "Karotte",
          "Zapfen",
          "Glocke"
        ],
        [
          "Schlüssel",
          "Feder",
          "Ast",
          "Erdbeere",
          "Ball"
        ]
      ],
      "answer": [
        "Ast",
        "Glocke",
        "Blatt",
        "Erdbeere",
        "Zapfen"
      ]
    }
  },
  {
    "id": "treasure/5-0",
    "label": "Blatt, Ast, Karotte, Pilz (statt Karotte: Banane)",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Blatt",
        "Ast",
        "Karotte",
        "Pilz"
      ],
      "change": [
        "Karotte",
        "Banane"
      ],
      "bank": [
        [
          "Karotte",
          "Zapfen",
          "Ast",
          "Banane"
        ],
        [
          "Schneckenhaus",
          "Pilz",
          "Blatt",
          "Gänseblümchen"
        ]
      ],
      "answer": [
        "Blatt",
        "Ast",
        "Banane",
        "Pilz"
      ]
    }
  },
  {
    "id": "treasure/5-1",
    "label": "Erdbeere, Stein, Zapfen, Schneckenhaus (statt Erdbeere: Glocke)",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Erdbeere",
        "Stein",
        "Zapfen",
        "Schneckenhaus"
      ],
      "change": [
        "Erdbeere",
        "Glocke"
      ],
      "bank": [
        [
          "Schneckenhaus",
          "Ball",
          "Glocke",
          "Blatt"
        ],
        [
          "Banane",
          "Erdbeere",
          "Zapfen",
          "Stein"
        ]
      ],
      "answer": [
        "Glocke",
        "Stein",
        "Zapfen",
        "Schneckenhaus"
      ]
    }
  },
  {
    "id": "treasure/5-2",
    "label": "Pilz, Feder, Gänseblümchen, Schlüssel (statt Feder: Karotte)",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Pilz",
        "Feder",
        "Gänseblümchen",
        "Schlüssel"
      ],
      "change": [
        "Feder",
        "Karotte"
      ],
      "bank": [
        [
          "Feder",
          "Banane",
          "Zapfen",
          "Ball"
        ],
        [
          "Pilz",
          "Gänseblümchen",
          "Karotte",
          "Schlüssel"
        ]
      ],
      "answer": [
        "Pilz",
        "Karotte",
        "Gänseblümchen",
        "Schlüssel"
      ]
    }
  },
  {
    "id": "treasure/5-3",
    "label": "Tasse, Zapfen, Ball, Stein (statt Tasse: Glocke)",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Tasse",
        "Zapfen",
        "Ball",
        "Stein"
      ],
      "change": [
        "Tasse",
        "Glocke"
      ],
      "bank": [
        [
          "Zapfen",
          "Ball",
          "Feder",
          "Tasse"
        ],
        [
          "Pilz",
          "Blatt",
          "Stein",
          "Glocke"
        ]
      ],
      "answer": [
        "Glocke",
        "Zapfen",
        "Ball",
        "Stein"
      ]
    }
  },
  {
    "id": "treasure/6-0",
    "label": "2 Zapfen, 3 Äpfel, 1 Pilz",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Zapfen",
        "Zapfen",
        "Apfel",
        "Apfel",
        "Apfel",
        "Pilz"
      ],
      "lines": [
        "2 Zapfen",
        "3 Äpfel",
        "1 Pilz"
      ],
      "bank": [
        [
          "Apfel",
          "Zapfen",
          "Tasse",
          "Zapfen",
          "Glocke",
          "Zapfen"
        ],
        [
          "Apfel",
          "Pilz",
          "Glocke",
          "Pilz",
          "Apfel",
          "Apfel"
        ]
      ],
      "answer": [
        "Zapfen",
        "Zapfen",
        "Apfel",
        "Apfel",
        "Apfel",
        "Pilz"
      ]
    }
  },
  {
    "id": "treasure/6-1",
    "label": "1 Stein, 2 Karotten, 3 Federn",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Stein",
        "Karotte",
        "Karotte",
        "Feder",
        "Feder",
        "Feder"
      ],
      "lines": [
        "1 Stein",
        "2 Karotten",
        "3 Federn"
      ],
      "bank": [
        [
          "Karotte",
          "Gänseblümchen",
          "Feder",
          "Banane",
          "Karotte",
          "Banane"
        ],
        [
          "Feder",
          "Karotte",
          "Stein",
          "Stein",
          "Feder",
          "Feder"
        ]
      ],
      "answer": [
        "Stein",
        "Karotte",
        "Karotte",
        "Feder",
        "Feder",
        "Feder"
      ]
    }
  },
  {
    "id": "treasure/6-2",
    "label": "3 Bälle, 1 Blatt, 2 Äste",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Ball",
        "Ball",
        "Ball",
        "Blatt",
        "Ast",
        "Ast"
      ],
      "lines": [
        "3 Bälle",
        "1 Blatt",
        "2 Äste"
      ],
      "bank": [
        [
          "Ast",
          "Ball",
          "Ball",
          "Ast",
          "Banane",
          "Schlüssel"
        ],
        [
          "Ball",
          "Banane",
          "Ast",
          "Blatt",
          "Blatt",
          "Ball"
        ]
      ],
      "answer": [
        "Ball",
        "Ball",
        "Ball",
        "Blatt",
        "Ast",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/6-3",
    "label": "2 Pilze, 1 Banane, 3 Steine",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Pilz",
        "Pilz",
        "Banane",
        "Stein",
        "Stein",
        "Stein"
      ],
      "lines": [
        "2 Pilze",
        "1 Banane",
        "3 Steine"
      ],
      "bank": [
        [
          "Banane",
          "Zapfen",
          "Pilz",
          "Stein",
          "Stein",
          "Pilz"
        ],
        [
          "Stein",
          "Stein",
          "Gänseblümchen",
          "Pilz",
          "Banane",
          "Gänseblümchen"
        ]
      ],
      "answer": [
        "Pilz",
        "Pilz",
        "Banane",
        "Stein",
        "Stein",
        "Stein"
      ]
    }
  },
  {
    "id": "treasure/7-0",
    "label": "Feder, Pilz, Tasse, Banane, Schneckenhaus, Ast",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die sechs Dinge.",
      "list": [
        "Feder",
        "Pilz",
        "Tasse",
        "Banane",
        "Schneckenhaus",
        "Ast"
      ],
      "bank": [
        [
          "Feder",
          "Blatt",
          "Zapfen",
          "Tasse",
          "Ball"
        ],
        [
          "Pilz",
          "Glocke",
          "Ast",
          "Schneckenhaus",
          "Banane"
        ]
      ],
      "answer": [
        "Feder",
        "Pilz",
        "Tasse",
        "Banane",
        "Schneckenhaus",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/7-1",
    "label": "Schlüssel, Stein, Zapfen, Gänseblümchen, Ball, Blatt",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die sechs Dinge.",
      "list": [
        "Schlüssel",
        "Stein",
        "Zapfen",
        "Gänseblümchen",
        "Ball",
        "Blatt"
      ],
      "bank": [
        [
          "Blatt",
          "Ball",
          "Ast",
          "Tasse",
          "Stein"
        ],
        [
          "Schneckenhaus",
          "Banane",
          "Schlüssel",
          "Zapfen",
          "Gänseblümchen"
        ]
      ],
      "answer": [
        "Schlüssel",
        "Stein",
        "Zapfen",
        "Gänseblümchen",
        "Ball",
        "Blatt"
      ]
    }
  },
  {
    "id": "treasure/7-2",
    "label": "Apfel, Stein, Blatt, Feder, Zapfen (statt Feder: Tasse)",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Apfel",
        "Stein",
        "Blatt",
        "Feder",
        "Zapfen"
      ],
      "lines": [
        "Apfel",
        "Stein",
        "Blatt",
        "Feder",
        "Zapfen"
      ],
      "change": [
        "Feder",
        "Tasse"
      ],
      "bank": [
        [
          "Apfel",
          "Glocke",
          "Schlüssel",
          "Feder",
          "Tasse"
        ],
        [
          "Schneckenhaus",
          "Blatt",
          "Stein",
          "Zapfen",
          "Karotte"
        ]
      ],
      "answer": [
        "Apfel",
        "Stein",
        "Blatt",
        "Tasse",
        "Zapfen"
      ]
    }
  },
  {
    "id": "treasure/7-3",
    "label": "Pilz, Ast, Glocke, Schneckenhaus, Karotte (statt Glocke: Banane)",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Pilz",
        "Ast",
        "Glocke",
        "Schneckenhaus",
        "Karotte"
      ],
      "lines": [
        "Pilz",
        "Ast",
        "Glocke",
        "Schneckenhaus",
        "Karotte"
      ],
      "change": [
        "Glocke",
        "Banane"
      ],
      "bank": [
        [
          "Schneckenhaus",
          "Blatt",
          "Erdbeere",
          "Ast",
          "Glocke"
        ],
        [
          "Banane",
          "Karotte",
          "Pilz",
          "Schlüssel",
          "Zapfen"
        ]
      ],
      "answer": [
        "Pilz",
        "Ast",
        "Banane",
        "Schneckenhaus",
        "Karotte"
      ]
    }
  }
]
```
