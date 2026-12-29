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
| `treasure/0-0` | Pilz, Feder, Hagebutte — Merke dir die drei Dinge. | ["Pilz","Feder","Hagebutte"] | M1 |
| `treasure/0-1` | Zapfen, Himbeere, Stein — Merke dir die drei Dinge. | ["Zapfen","Himbeere","Stein"] | M1 |
| `treasure/0-2` | Schneckenhaus, Blatt, Nuss — Merke dir die drei Dinge. | ["Schneckenhaus","Blatt","Nuss"] | M1 |
| `treasure/0-3` | Eichel, Heidelbeere, Ast — Merke dir die drei Dinge. | ["Eichel","Heidelbeere","Ast"] | M1 |
| `treasure/1-0` | Kastanie, Gänseblümchen, Pilz, Stein — Merke dir die vier Dinge. | ["Kastanie","Gänseblümchen","Pilz","Stein"] | M1 |
| `treasure/1-1` | Feder, Zapfen, Himbeere, Schneckenhaus — Merke dir die vier Dinge. | ["Feder","Zapfen","Himbeere","Schneckenhaus"] | M1 |
| `treasure/1-2` | Ast, Hagebutte, Eichel, Blatt — Merke dir die vier Dinge. | ["Ast","Hagebutte","Eichel","Blatt"] | M1 |
| `treasure/1-3` | Heidelbeere, Stein, Nuss, Pilz — Merke dir die vier Dinge. | ["Heidelbeere","Stein","Nuss","Pilz"] | M1 |
| `treasure/2-0` | Feder, Stein, Nuss, Ast — Lies die Liste und merke sie dir. | ["Feder","Stein","Nuss","Ast"] | M1 |
| `treasure/2-1` | Pilz, Eichel, Blatt, Zapfen — Lies die Liste und merke sie dir. | ["Pilz","Eichel","Blatt","Zapfen"] | M1 |
| `treasure/2-2` | Himbeere, Ast, Kastanie, Stein — Lies die Liste und merke sie dir. | ["Himbeere","Ast","Kastanie","Stein"] | M1 |
| `treasure/2-3` | Nuss, Feder, Pilz, Blatt — Lies die Liste und merke sie dir. | ["Nuss","Feder","Pilz","Blatt"] | M1 |
| `treasure/3-0` | Zapfen, Kastanie, Blatt, Schneckenhaus, Heidelbeere — Merke dir die fünf Dinge. | ["Zapfen","Kastanie","Blatt","Schneckenhaus","Heidelbeere"] | M2 |
| `treasure/3-1` | Pilz, Himbeere, Feder, Stein, Eichel — Merke dir die fünf Dinge. | ["Pilz","Himbeere","Feder","Stein","Eichel"] | M2 |
| `treasure/3-2` | Hagebutte, Nuss, Ast, Gänseblümchen, Zapfen — Merke dir die fünf Dinge. | ["Hagebutte","Nuss","Ast","Gänseblümchen","Zapfen"] | M2 |
| `treasure/3-3` | Schneckenhaus, Kastanie, Pilz, Heidelbeere, Feder — Merke dir die fünf Dinge. | ["Schneckenhaus","Kastanie","Pilz","Heidelbeere","Feder"] | M2 |
| `treasure/4-0` | Stein, Blatt, Eichel, Feder, Ast — Lies die Liste und merke sie dir. | ["Stein","Blatt","Eichel","Feder","Ast"] | M2 |
| `treasure/4-1` | Kastanie, Pilz, Zapfen, Nuss, Himbeere — Lies die Liste und merke sie dir. | ["Kastanie","Pilz","Zapfen","Nuss","Himbeere"] | M2 |
| `treasure/4-2` | Feder, Schneckenhaus, Stein, Pilz, Eichel — Lies die Liste und merke sie dir. | ["Feder","Schneckenhaus","Stein","Pilz","Eichel"] | M2 |
| `treasure/4-3` | Ast, Nuss, Blatt, Hagebutte, Zapfen — Lies die Liste und merke sie dir. | ["Ast","Nuss","Blatt","Hagebutte","Zapfen"] | M2 |
| `treasure/5-0` | Blatt, Ast, Eichel, Pilz (statt Eichel: Kastanie) — Merke dir die vier Dinge. | ["Blatt","Ast","Kastanie","Pilz"] | M2 |
| `treasure/5-1` | Himbeere, Stein, Zapfen, Schneckenhaus (statt Himbeere: Heidelbeere) — Merke dir die vier Dinge. | ["Heidelbeere","Stein","Zapfen","Schneckenhaus"] | M2 |
| `treasure/5-2` | Pilz, Feder, Gänseblümchen, Nuss (statt Feder: Hagebutte) — Merke dir die vier Dinge. | ["Pilz","Hagebutte","Gänseblümchen","Nuss"] | M2 |
| `treasure/5-3` | Kastanie, Zapfen, Ast, Stein (statt Kastanie: Eichel) — Merke dir die vier Dinge. | ["Eichel","Zapfen","Ast","Stein"] | M2 |
| `treasure/6-0` | 2 Zapfen, 3 Nüsse, 1 Pilz — Lies die Liste und merke sie dir. | ["Zapfen","Zapfen","Nuss","Nuss","Nuss","Pilz"] | M3 |
| `treasure/6-1` | 1 Stein, 2 Eicheln, 3 Federn — Lies die Liste und merke sie dir. | ["Stein","Eichel","Eichel","Feder","Feder","Feder"] | M3 |
| `treasure/6-2` | 3 Kastanien, 1 Blatt, 2 Äste — Lies die Liste und merke sie dir. | ["Kastanie","Kastanie","Kastanie","Blatt","Ast","Ast"] | M3 |
| `treasure/6-3` | 2 Pilze, 1 Himbeere, 3 Steine — Lies die Liste und merke sie dir. | ["Pilz","Pilz","Himbeere","Stein","Stein","Stein"] | M3 |
| `treasure/7-0` | Feder, Pilz, Kastanie, Heidelbeere, Schneckenhaus, Ast — Merke dir die sechs Dinge. | ["Feder","Pilz","Kastanie","Heidelbeere","Schneckenhaus","Ast"] | M3 |
| `treasure/7-1` | Hagebutte, Stein, Zapfen, Gänseblümchen, Nuss, Blatt — Merke dir die sechs Dinge. | ["Hagebutte","Stein","Zapfen","Gänseblümchen","Nuss","Blatt"] | M3 |
| `treasure/7-2` | Eichel, Stein, Blatt, Feder, Zapfen (statt Feder: Nuss) — Lies die Liste und merke sie dir. | ["Eichel","Stein","Blatt","Nuss","Zapfen"] | M3 |
| `treasure/7-3` | Pilz, Ast, Nuss, Schneckenhaus, Kastanie (statt Nuss: Eichel) — Lies die Liste und merke sie dir. | ["Pilz","Ast","Eichel","Schneckenhaus","Kastanie"] | M3 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "treasure/0-0",
    "label": "Pilz, Feder, Hagebutte",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die drei Dinge.",
      "list": [
        "Pilz",
        "Feder",
        "Hagebutte"
      ],
      "bank": [
        [
          "Pilz",
          "Blatt",
          "Eichel"
        ],
        [
          "Feder",
          "Heidelbeere",
          "Hagebutte"
        ]
      ],
      "answer": [
        "Pilz",
        "Feder",
        "Hagebutte"
      ]
    }
  },
  {
    "id": "treasure/0-1",
    "label": "Zapfen, Himbeere, Stein",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die drei Dinge.",
      "list": [
        "Zapfen",
        "Himbeere",
        "Stein"
      ],
      "bank": [
        [
          "Feder",
          "Pilz",
          "Heidelbeere"
        ],
        [
          "Zapfen",
          "Himbeere",
          "Stein"
        ]
      ],
      "answer": [
        "Zapfen",
        "Himbeere",
        "Stein"
      ]
    }
  },
  {
    "id": "treasure/0-2",
    "label": "Schneckenhaus, Blatt, Nuss",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die drei Dinge.",
      "list": [
        "Schneckenhaus",
        "Blatt",
        "Nuss"
      ],
      "bank": [
        [
          "Zapfen",
          "Hagebutte",
          "Heidelbeere"
        ],
        [
          "Nuss",
          "Blatt",
          "Schneckenhaus"
        ]
      ],
      "answer": [
        "Schneckenhaus",
        "Blatt",
        "Nuss"
      ]
    }
  },
  {
    "id": "treasure/0-3",
    "label": "Eichel, Heidelbeere, Ast",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die drei Dinge.",
      "list": [
        "Eichel",
        "Heidelbeere",
        "Ast"
      ],
      "bank": [
        [
          "Ast",
          "Heidelbeere",
          "Blatt"
        ],
        [
          "Stein",
          "Eichel",
          "Zapfen"
        ]
      ],
      "answer": [
        "Eichel",
        "Heidelbeere",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/1-0",
    "label": "Kastanie, Gänseblümchen, Pilz, Stein",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Kastanie",
        "Gänseblümchen",
        "Pilz",
        "Stein"
      ],
      "bank": [
        [
          "Stein",
          "Zapfen",
          "Gänseblümchen",
          "Pilz"
        ],
        [
          "Kastanie",
          "Ast",
          "Hagebutte",
          "Eichel"
        ]
      ],
      "answer": [
        "Kastanie",
        "Gänseblümchen",
        "Pilz",
        "Stein"
      ]
    }
  },
  {
    "id": "treasure/1-1",
    "label": "Feder, Zapfen, Himbeere, Schneckenhaus",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Feder",
        "Zapfen",
        "Himbeere",
        "Schneckenhaus"
      ],
      "bank": [
        [
          "Feder",
          "Zapfen",
          "Heidelbeere",
          "Himbeere"
        ],
        [
          "Schneckenhaus",
          "Pilz",
          "Eichel",
          "Blatt"
        ]
      ],
      "answer": [
        "Feder",
        "Zapfen",
        "Himbeere",
        "Schneckenhaus"
      ]
    }
  },
  {
    "id": "treasure/1-2",
    "label": "Ast, Hagebutte, Eichel, Blatt",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Ast",
        "Hagebutte",
        "Eichel",
        "Blatt"
      ],
      "bank": [
        [
          "Blatt",
          "Ast",
          "Hagebutte",
          "Eichel"
        ],
        [
          "Kastanie",
          "Pilz",
          "Gänseblümchen",
          "Himbeere"
        ]
      ],
      "answer": [
        "Ast",
        "Hagebutte",
        "Eichel",
        "Blatt"
      ]
    }
  },
  {
    "id": "treasure/1-3",
    "label": "Heidelbeere, Stein, Nuss, Pilz",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Heidelbeere",
        "Stein",
        "Nuss",
        "Pilz"
      ],
      "bank": [
        [
          "Stein",
          "Pilz",
          "Nuss",
          "Kastanie"
        ],
        [
          "Blatt",
          "Heidelbeere",
          "Schneckenhaus",
          "Eichel"
        ]
      ],
      "answer": [
        "Heidelbeere",
        "Stein",
        "Nuss",
        "Pilz"
      ]
    }
  },
  {
    "id": "treasure/2-0",
    "label": "Feder, Stein, Nuss, Ast",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Feder",
        "Stein",
        "Nuss",
        "Ast"
      ],
      "lines": [
        "Feder",
        "Stein",
        "Nuss",
        "Ast"
      ],
      "bank": [
        [
          "Hagebutte",
          "Eichel",
          "Nuss",
          "Feder"
        ],
        [
          "Heidelbeere",
          "Stein",
          "Zapfen",
          "Ast"
        ]
      ],
      "answer": [
        "Feder",
        "Stein",
        "Nuss",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/2-1",
    "label": "Pilz, Eichel, Blatt, Zapfen",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Pilz",
        "Eichel",
        "Blatt",
        "Zapfen"
      ],
      "lines": [
        "Pilz",
        "Eichel",
        "Blatt",
        "Zapfen"
      ],
      "bank": [
        [
          "Feder",
          "Heidelbeere",
          "Schneckenhaus",
          "Pilz"
        ],
        [
          "Blatt",
          "Eichel",
          "Stein",
          "Zapfen"
        ]
      ],
      "answer": [
        "Pilz",
        "Eichel",
        "Blatt",
        "Zapfen"
      ]
    }
  },
  {
    "id": "treasure/2-2",
    "label": "Himbeere, Ast, Kastanie, Stein",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Himbeere",
        "Ast",
        "Kastanie",
        "Stein"
      ],
      "lines": [
        "Himbeere",
        "Ast",
        "Kastanie",
        "Stein"
      ],
      "bank": [
        [
          "Kastanie",
          "Stein",
          "Feder",
          "Eichel"
        ],
        [
          "Ast",
          "Zapfen",
          "Himbeere",
          "Gänseblümchen"
        ]
      ],
      "answer": [
        "Himbeere",
        "Ast",
        "Kastanie",
        "Stein"
      ]
    }
  },
  {
    "id": "treasure/2-3",
    "label": "Nuss, Feder, Pilz, Blatt",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Nuss",
        "Feder",
        "Pilz",
        "Blatt"
      ],
      "lines": [
        "Nuss",
        "Feder",
        "Pilz",
        "Blatt"
      ],
      "bank": [
        [
          "Zapfen",
          "Pilz",
          "Nuss",
          "Eichel"
        ],
        [
          "Feder",
          "Hagebutte",
          "Blatt",
          "Stein"
        ]
      ],
      "answer": [
        "Nuss",
        "Feder",
        "Pilz",
        "Blatt"
      ]
    }
  },
  {
    "id": "treasure/3-0",
    "label": "Zapfen, Kastanie, Blatt, Schneckenhaus, Heidelbeere",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die fünf Dinge.",
      "list": [
        "Zapfen",
        "Kastanie",
        "Blatt",
        "Schneckenhaus",
        "Heidelbeere"
      ],
      "bank": [
        [
          "Schneckenhaus",
          "Pilz",
          "Zapfen",
          "Kastanie",
          "Gänseblümchen"
        ],
        [
          "Heidelbeere",
          "Blatt",
          "Eichel",
          "Ast",
          "Nuss"
        ]
      ],
      "answer": [
        "Zapfen",
        "Kastanie",
        "Blatt",
        "Schneckenhaus",
        "Heidelbeere"
      ]
    }
  },
  {
    "id": "treasure/3-1",
    "label": "Pilz, Himbeere, Feder, Stein, Eichel",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die fünf Dinge.",
      "list": [
        "Pilz",
        "Himbeere",
        "Feder",
        "Stein",
        "Eichel"
      ],
      "bank": [
        [
          "Blatt",
          "Pilz",
          "Ast",
          "Himbeere",
          "Stein"
        ],
        [
          "Feder",
          "Hagebutte",
          "Gänseblümchen",
          "Kastanie",
          "Eichel"
        ]
      ],
      "answer": [
        "Pilz",
        "Himbeere",
        "Feder",
        "Stein",
        "Eichel"
      ]
    }
  },
  {
    "id": "treasure/3-2",
    "label": "Hagebutte, Nuss, Ast, Gänseblümchen, Zapfen",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die fünf Dinge.",
      "list": [
        "Hagebutte",
        "Nuss",
        "Ast",
        "Gänseblümchen",
        "Zapfen"
      ],
      "bank": [
        [
          "Gänseblümchen",
          "Ast",
          "Eichel",
          "Hagebutte",
          "Pilz"
        ],
        [
          "Zapfen",
          "Blatt",
          "Nuss",
          "Himbeere",
          "Feder"
        ]
      ],
      "answer": [
        "Hagebutte",
        "Nuss",
        "Ast",
        "Gänseblümchen",
        "Zapfen"
      ]
    }
  },
  {
    "id": "treasure/3-3",
    "label": "Schneckenhaus, Kastanie, Pilz, Heidelbeere, Feder",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die fünf Dinge.",
      "list": [
        "Schneckenhaus",
        "Kastanie",
        "Pilz",
        "Heidelbeere",
        "Feder"
      ],
      "bank": [
        [
          "Eichel",
          "Pilz",
          "Heidelbeere",
          "Kastanie",
          "Schneckenhaus"
        ],
        [
          "Zapfen",
          "Himbeere",
          "Nuss",
          "Feder",
          "Hagebutte"
        ]
      ],
      "answer": [
        "Schneckenhaus",
        "Kastanie",
        "Pilz",
        "Heidelbeere",
        "Feder"
      ]
    }
  },
  {
    "id": "treasure/4-0",
    "label": "Stein, Blatt, Eichel, Feder, Ast",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Stein",
        "Blatt",
        "Eichel",
        "Feder",
        "Ast"
      ],
      "lines": [
        "Stein",
        "Blatt",
        "Eichel",
        "Feder",
        "Ast"
      ],
      "bank": [
        [
          "Schneckenhaus",
          "Blatt",
          "Gänseblümchen",
          "Heidelbeere",
          "Feder"
        ],
        [
          "Eichel",
          "Ast",
          "Zapfen",
          "Stein",
          "Pilz"
        ]
      ],
      "answer": [
        "Stein",
        "Blatt",
        "Eichel",
        "Feder",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/4-1",
    "label": "Kastanie, Pilz, Zapfen, Nuss, Himbeere",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Kastanie",
        "Pilz",
        "Zapfen",
        "Nuss",
        "Himbeere"
      ],
      "lines": [
        "Kastanie",
        "Pilz",
        "Zapfen",
        "Nuss",
        "Himbeere"
      ],
      "bank": [
        [
          "Feder",
          "Zapfen",
          "Pilz",
          "Ast",
          "Schneckenhaus"
        ],
        [
          "Nuss",
          "Himbeere",
          "Stein",
          "Kastanie",
          "Eichel"
        ]
      ],
      "answer": [
        "Kastanie",
        "Pilz",
        "Zapfen",
        "Nuss",
        "Himbeere"
      ]
    }
  },
  {
    "id": "treasure/4-2",
    "label": "Feder, Schneckenhaus, Stein, Pilz, Eichel",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Feder",
        "Schneckenhaus",
        "Stein",
        "Pilz",
        "Eichel"
      ],
      "lines": [
        "Feder",
        "Schneckenhaus",
        "Stein",
        "Pilz",
        "Eichel"
      ],
      "bank": [
        [
          "Gänseblümchen",
          "Feder",
          "Heidelbeere",
          "Eichel",
          "Nuss"
        ],
        [
          "Kastanie",
          "Hagebutte",
          "Schneckenhaus",
          "Pilz",
          "Stein"
        ]
      ],
      "answer": [
        "Feder",
        "Schneckenhaus",
        "Stein",
        "Pilz",
        "Eichel"
      ]
    }
  },
  {
    "id": "treasure/4-3",
    "label": "Ast, Nuss, Blatt, Hagebutte, Zapfen",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Ast",
        "Nuss",
        "Blatt",
        "Hagebutte",
        "Zapfen"
      ],
      "lines": [
        "Ast",
        "Nuss",
        "Blatt",
        "Hagebutte",
        "Zapfen"
      ],
      "bank": [
        [
          "Pilz",
          "Feder",
          "Nuss",
          "Zapfen",
          "Kastanie"
        ],
        [
          "Schneckenhaus",
          "Ast",
          "Blatt",
          "Himbeere",
          "Hagebutte"
        ]
      ],
      "answer": [
        "Ast",
        "Nuss",
        "Blatt",
        "Hagebutte",
        "Zapfen"
      ]
    }
  },
  {
    "id": "treasure/5-0",
    "label": "Blatt, Ast, Eichel, Pilz (statt Eichel: Kastanie)",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Blatt",
        "Ast",
        "Eichel",
        "Pilz"
      ],
      "change": [
        "Eichel",
        "Kastanie"
      ],
      "bank": [
        [
          "Kastanie",
          "Ast",
          "Pilz",
          "Nuss"
        ],
        [
          "Eichel",
          "Blatt",
          "Zapfen",
          "Schneckenhaus"
        ]
      ],
      "answer": [
        "Blatt",
        "Ast",
        "Kastanie",
        "Pilz"
      ]
    }
  },
  {
    "id": "treasure/5-1",
    "label": "Himbeere, Stein, Zapfen, Schneckenhaus (statt Himbeere: Heidelbeere)",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Himbeere",
        "Stein",
        "Zapfen",
        "Schneckenhaus"
      ],
      "change": [
        "Himbeere",
        "Heidelbeere"
      ],
      "bank": [
        [
          "Blatt",
          "Schneckenhaus",
          "Ast",
          "Heidelbeere"
        ],
        [
          "Himbeere",
          "Zapfen",
          "Stein",
          "Gänseblümchen"
        ]
      ],
      "answer": [
        "Heidelbeere",
        "Stein",
        "Zapfen",
        "Schneckenhaus"
      ]
    }
  },
  {
    "id": "treasure/5-2",
    "label": "Pilz, Feder, Gänseblümchen, Nuss (statt Feder: Hagebutte)",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Pilz",
        "Feder",
        "Gänseblümchen",
        "Nuss"
      ],
      "change": [
        "Feder",
        "Hagebutte"
      ],
      "bank": [
        [
          "Nuss",
          "Zapfen",
          "Eichel",
          "Pilz"
        ],
        [
          "Feder",
          "Hagebutte",
          "Gänseblümchen",
          "Blatt"
        ]
      ],
      "answer": [
        "Pilz",
        "Hagebutte",
        "Gänseblümchen",
        "Nuss"
      ]
    }
  },
  {
    "id": "treasure/5-3",
    "label": "Kastanie, Zapfen, Ast, Stein (statt Kastanie: Eichel)",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Dinge.",
      "list": [
        "Kastanie",
        "Zapfen",
        "Ast",
        "Stein"
      ],
      "change": [
        "Kastanie",
        "Eichel"
      ],
      "bank": [
        [
          "Zapfen",
          "Ast",
          "Kastanie",
          "Nuss"
        ],
        [
          "Blatt",
          "Stein",
          "Eichel",
          "Pilz"
        ]
      ],
      "answer": [
        "Eichel",
        "Zapfen",
        "Ast",
        "Stein"
      ]
    }
  },
  {
    "id": "treasure/6-0",
    "label": "2 Zapfen, 3 Nüsse, 1 Pilz",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Zapfen",
        "Zapfen",
        "Nuss",
        "Nuss",
        "Nuss",
        "Pilz"
      ],
      "lines": [
        "2 Zapfen",
        "3 Nüsse",
        "1 Pilz"
      ],
      "bank": [
        [
          "Zapfen",
          "Pilz",
          "Nuss",
          "Blatt",
          "Zapfen",
          "Stein"
        ],
        [
          "Nuss",
          "Nuss",
          "Pilz",
          "Stein",
          "Nuss",
          "Zapfen"
        ]
      ],
      "answer": [
        "Zapfen",
        "Zapfen",
        "Nuss",
        "Nuss",
        "Nuss",
        "Pilz"
      ]
    }
  },
  {
    "id": "treasure/6-1",
    "label": "1 Stein, 2 Eicheln, 3 Federn",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Stein",
        "Eichel",
        "Eichel",
        "Feder",
        "Feder",
        "Feder"
      ],
      "lines": [
        "1 Stein",
        "2 Eicheln",
        "3 Federn"
      ],
      "bank": [
        [
          "Feder",
          "Eichel",
          "Ast",
          "Eichel",
          "Feder",
          "Feder"
        ],
        [
          "Eichel",
          "Stein",
          "Gänseblümchen",
          "Gänseblümchen",
          "Feder",
          "Stein"
        ]
      ],
      "answer": [
        "Stein",
        "Eichel",
        "Eichel",
        "Feder",
        "Feder",
        "Feder"
      ]
    }
  },
  {
    "id": "treasure/6-2",
    "label": "3 Kastanien, 1 Blatt, 2 Äste",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Kastanie",
        "Kastanie",
        "Kastanie",
        "Blatt",
        "Ast",
        "Ast"
      ],
      "lines": [
        "3 Kastanien",
        "1 Blatt",
        "2 Äste"
      ],
      "bank": [
        [
          "Feder",
          "Kastanie",
          "Kastanie",
          "Ast",
          "Ast",
          "Kastanie"
        ],
        [
          "Gänseblümchen",
          "Ast",
          "Gänseblümchen",
          "Blatt",
          "Kastanie",
          "Blatt"
        ]
      ],
      "answer": [
        "Kastanie",
        "Kastanie",
        "Kastanie",
        "Blatt",
        "Ast",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/6-3",
    "label": "2 Pilze, 1 Himbeere, 3 Steine",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Pilz",
        "Pilz",
        "Himbeere",
        "Stein",
        "Stein",
        "Stein"
      ],
      "lines": [
        "2 Pilze",
        "1 Himbeere",
        "3 Steine"
      ],
      "bank": [
        [
          "Stein",
          "Himbeere",
          "Stein",
          "Pilz",
          "Pilz",
          "Stein"
        ],
        [
          "Stein",
          "Schneckenhaus",
          "Pilz",
          "Himbeere",
          "Schneckenhaus",
          "Gänseblümchen"
        ]
      ],
      "answer": [
        "Pilz",
        "Pilz",
        "Himbeere",
        "Stein",
        "Stein",
        "Stein"
      ]
    }
  },
  {
    "id": "treasure/7-0",
    "label": "Feder, Pilz, Kastanie, Heidelbeere, Schneckenhaus, Ast",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die sechs Dinge.",
      "list": [
        "Feder",
        "Pilz",
        "Kastanie",
        "Heidelbeere",
        "Schneckenhaus",
        "Ast"
      ],
      "bank": [
        [
          "Feder",
          "Ast",
          "Kastanie",
          "Himbeere",
          "Pilz"
        ],
        [
          "Hagebutte",
          "Schneckenhaus",
          "Eichel",
          "Heidelbeere",
          "Zapfen"
        ]
      ],
      "answer": [
        "Feder",
        "Pilz",
        "Kastanie",
        "Heidelbeere",
        "Schneckenhaus",
        "Ast"
      ]
    }
  },
  {
    "id": "treasure/7-1",
    "label": "Hagebutte, Stein, Zapfen, Gänseblümchen, Nuss, Blatt",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die sechs Dinge.",
      "list": [
        "Hagebutte",
        "Stein",
        "Zapfen",
        "Gänseblümchen",
        "Nuss",
        "Blatt"
      ],
      "bank": [
        [
          "Blatt",
          "Stein",
          "Himbeere",
          "Nuss",
          "Eichel"
        ],
        [
          "Pilz",
          "Hagebutte",
          "Zapfen",
          "Gänseblümchen",
          "Schneckenhaus"
        ]
      ],
      "answer": [
        "Hagebutte",
        "Stein",
        "Zapfen",
        "Gänseblümchen",
        "Nuss",
        "Blatt"
      ]
    }
  },
  {
    "id": "treasure/7-2",
    "label": "Eichel, Stein, Blatt, Feder, Zapfen (statt Feder: Nuss)",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Eichel",
        "Stein",
        "Blatt",
        "Feder",
        "Zapfen"
      ],
      "lines": [
        "Eichel",
        "Stein",
        "Blatt",
        "Feder",
        "Zapfen"
      ],
      "change": [
        "Feder",
        "Nuss"
      ],
      "bank": [
        [
          "Eichel",
          "Schneckenhaus",
          "Pilz",
          "Gänseblümchen",
          "Nuss"
        ],
        [
          "Blatt",
          "Stein",
          "Feder",
          "Kastanie",
          "Zapfen"
        ]
      ],
      "answer": [
        "Eichel",
        "Stein",
        "Blatt",
        "Nuss",
        "Zapfen"
      ]
    }
  },
  {
    "id": "treasure/7-3",
    "label": "Pilz, Ast, Nuss, Schneckenhaus, Kastanie (statt Nuss: Eichel)",
    "question": {
      "kind": "treasure",
      "prompt": "Lies die Liste und merke sie dir.",
      "list": [
        "Pilz",
        "Ast",
        "Nuss",
        "Schneckenhaus",
        "Kastanie"
      ],
      "lines": [
        "Pilz",
        "Ast",
        "Nuss",
        "Schneckenhaus",
        "Kastanie"
      ],
      "change": [
        "Nuss",
        "Eichel"
      ],
      "bank": [
        [
          "Feder",
          "Zapfen",
          "Ast",
          "Nuss",
          "Kastanie"
        ],
        [
          "Schneckenhaus",
          "Pilz",
          "Stein",
          "Eichel",
          "Gänseblümchen"
        ]
      ],
      "answer": [
        "Pilz",
        "Ast",
        "Eichel",
        "Schneckenhaus",
        "Kastanie"
      ]
    }
  }
]
```
