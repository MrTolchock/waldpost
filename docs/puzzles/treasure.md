# Gegenstände merken

[Alle Rätsel](../PUZZLE-CATALOGUE.md) · [Shared blueprint](../PUZZLE-BLUEPRINT.md)

- Stabile Rätsel-ID: `treasure`
- Host: squirrel
- Related competence: **Optionale Gedächtnisübung** — Gegenstände wiedererkennen
- Difficulty: Vier Dinge, eines fehlt; kein Zeitlimit
- Waldpost-Stufe: Merkstufe 1 (Denken und Merken); Regel: Vier Dinge merken: Merkstufe 1; Verteilung: M1 × 32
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
| `treasure/0-0` | Korb 1, fehlt: forest-leaf — Merke dir die vier Gegenstände. | "forest-leaf" | M1 |
| `treasure/0-1` | Korb 1, fehlt: forest-feather — Merke dir die vier Gegenstände. | "forest-feather" | M1 |
| `treasure/0-2` | Korb 1, fehlt: forest-mushroom — Merke dir die vier Gegenstände. | "forest-mushroom" | M1 |
| `treasure/0-3` | Korb 1, fehlt: forest-stone — Merke dir die vier Gegenstände. | "forest-stone" | M1 |
| `treasure/1-0` | Korb 2, fehlt: forest-feather — Merke dir die vier Gegenstände. | "forest-feather" | M1 |
| `treasure/1-1` | Korb 2, fehlt: forest-mushroom — Merke dir die vier Gegenstände. | "forest-mushroom" | M1 |
| `treasure/1-2` | Korb 2, fehlt: forest-stone — Merke dir die vier Gegenstände. | "forest-stone" | M1 |
| `treasure/1-3` | Korb 2, fehlt: forest-berry — Merke dir die vier Gegenstände. | "forest-berry" | M1 |
| `treasure/2-0` | Korb 3, fehlt: forest-mushroom — Merke dir die vier Gegenstände. | "forest-mushroom" | M1 |
| `treasure/2-1` | Korb 3, fehlt: forest-stone — Merke dir die vier Gegenstände. | "forest-stone" | M1 |
| `treasure/2-2` | Korb 3, fehlt: forest-berry — Merke dir die vier Gegenstände. | "forest-berry" | M1 |
| `treasure/2-3` | Korb 3, fehlt: forest-nut — Merke dir die vier Gegenstände. | "forest-nut" | M1 |
| `treasure/3-0` | Korb 4, fehlt: forest-stone — Merke dir die vier Gegenstände. | "forest-stone" | M1 |
| `treasure/3-1` | Korb 4, fehlt: forest-berry — Merke dir die vier Gegenstände. | "forest-berry" | M1 |
| `treasure/3-2` | Korb 4, fehlt: forest-nut — Merke dir die vier Gegenstände. | "forest-nut" | M1 |
| `treasure/3-3` | Korb 4, fehlt: forest-apple — Merke dir die vier Gegenstände. | "forest-apple" | M1 |
| `treasure/4-0` | Korb 5, fehlt: forest-berry — Merke dir die vier Gegenstände. | "forest-berry" | M1 |
| `treasure/4-1` | Korb 5, fehlt: forest-nut — Merke dir die vier Gegenstände. | "forest-nut" | M1 |
| `treasure/4-2` | Korb 5, fehlt: forest-apple — Merke dir die vier Gegenstände. | "forest-apple" | M1 |
| `treasure/4-3` | Korb 5, fehlt: forest-flower — Merke dir die vier Gegenstände. | "forest-flower" | M1 |
| `treasure/5-0` | Korb 6, fehlt: forest-nut — Merke dir die vier Gegenstände. | "forest-nut" | M1 |
| `treasure/5-1` | Korb 6, fehlt: forest-apple — Merke dir die vier Gegenstände. | "forest-apple" | M1 |
| `treasure/5-2` | Korb 6, fehlt: forest-flower — Merke dir die vier Gegenstände. | "forest-flower" | M1 |
| `treasure/5-3` | Korb 6, fehlt: forest-leaf — Merke dir die vier Gegenstände. | "forest-leaf" | M1 |
| `treasure/6-0` | Korb 7, fehlt: forest-apple — Merke dir die vier Gegenstände. | "forest-apple" | M1 |
| `treasure/6-1` | Korb 7, fehlt: forest-flower — Merke dir die vier Gegenstände. | "forest-flower" | M1 |
| `treasure/6-2` | Korb 7, fehlt: forest-leaf — Merke dir die vier Gegenstände. | "forest-leaf" | M1 |
| `treasure/6-3` | Korb 7, fehlt: forest-feather — Merke dir die vier Gegenstände. | "forest-feather" | M1 |
| `treasure/7-0` | Korb 8, fehlt: forest-flower — Merke dir die vier Gegenstände. | "forest-flower" | M1 |
| `treasure/7-1` | Korb 8, fehlt: forest-leaf — Merke dir die vier Gegenstände. | "forest-leaf" | M1 |
| `treasure/7-2` | Korb 8, fehlt: forest-feather — Merke dir die vier Gegenstände. | "forest-feather" | M1 |
| `treasure/7-3` | Korb 8, fehlt: forest-mushroom — Merke dir die vier Gegenstände. | "forest-mushroom" | M1 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "treasure/0-0",
    "label": "Korb 1, fehlt: forest-leaf",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-leaf",
        "forest-feather",
        "forest-mushroom",
        "forest-stone"
      ],
      "missing": 0,
      "answer": "forest-leaf",
      "choices": [
        "forest-leaf",
        "forest-berry",
        "forest-nut"
      ]
    }
  },
  {
    "id": "treasure/0-1",
    "label": "Korb 1, fehlt: forest-feather",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-leaf",
        "forest-feather",
        "forest-mushroom",
        "forest-stone"
      ],
      "missing": 1,
      "answer": "forest-feather",
      "choices": [
        "forest-feather",
        "forest-nut",
        "forest-apple"
      ]
    }
  },
  {
    "id": "treasure/0-2",
    "label": "Korb 1, fehlt: forest-mushroom",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-leaf",
        "forest-feather",
        "forest-mushroom",
        "forest-stone"
      ],
      "missing": 2,
      "answer": "forest-mushroom",
      "choices": [
        "forest-mushroom",
        "forest-apple",
        "forest-flower"
      ]
    }
  },
  {
    "id": "treasure/0-3",
    "label": "Korb 1, fehlt: forest-stone",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-leaf",
        "forest-feather",
        "forest-mushroom",
        "forest-stone"
      ],
      "missing": 3,
      "answer": "forest-stone",
      "choices": [
        "forest-stone",
        "forest-flower",
        "forest-berry"
      ]
    }
  },
  {
    "id": "treasure/1-0",
    "label": "Korb 2, fehlt: forest-feather",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-feather",
        "forest-mushroom",
        "forest-stone",
        "forest-berry"
      ],
      "missing": 0,
      "answer": "forest-feather",
      "choices": [
        "forest-feather",
        "forest-leaf",
        "forest-nut"
      ]
    }
  },
  {
    "id": "treasure/1-1",
    "label": "Korb 2, fehlt: forest-mushroom",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-feather",
        "forest-mushroom",
        "forest-stone",
        "forest-berry"
      ],
      "missing": 1,
      "answer": "forest-mushroom",
      "choices": [
        "forest-mushroom",
        "forest-nut",
        "forest-apple"
      ]
    }
  },
  {
    "id": "treasure/1-2",
    "label": "Korb 2, fehlt: forest-stone",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-feather",
        "forest-mushroom",
        "forest-stone",
        "forest-berry"
      ],
      "missing": 2,
      "answer": "forest-stone",
      "choices": [
        "forest-stone",
        "forest-apple",
        "forest-flower"
      ]
    }
  },
  {
    "id": "treasure/1-3",
    "label": "Korb 2, fehlt: forest-berry",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-feather",
        "forest-mushroom",
        "forest-stone",
        "forest-berry"
      ],
      "missing": 3,
      "answer": "forest-berry",
      "choices": [
        "forest-berry",
        "forest-flower",
        "forest-leaf"
      ]
    }
  },
  {
    "id": "treasure/2-0",
    "label": "Korb 3, fehlt: forest-mushroom",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-mushroom",
        "forest-stone",
        "forest-berry",
        "forest-nut"
      ],
      "missing": 0,
      "answer": "forest-mushroom",
      "choices": [
        "forest-mushroom",
        "forest-leaf",
        "forest-feather"
      ]
    }
  },
  {
    "id": "treasure/2-1",
    "label": "Korb 3, fehlt: forest-stone",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-mushroom",
        "forest-stone",
        "forest-berry",
        "forest-nut"
      ],
      "missing": 1,
      "answer": "forest-stone",
      "choices": [
        "forest-stone",
        "forest-feather",
        "forest-apple"
      ]
    }
  },
  {
    "id": "treasure/2-2",
    "label": "Korb 3, fehlt: forest-berry",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-mushroom",
        "forest-stone",
        "forest-berry",
        "forest-nut"
      ],
      "missing": 2,
      "answer": "forest-berry",
      "choices": [
        "forest-berry",
        "forest-apple",
        "forest-flower"
      ]
    }
  },
  {
    "id": "treasure/2-3",
    "label": "Korb 3, fehlt: forest-nut",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-mushroom",
        "forest-stone",
        "forest-berry",
        "forest-nut"
      ],
      "missing": 3,
      "answer": "forest-nut",
      "choices": [
        "forest-nut",
        "forest-flower",
        "forest-leaf"
      ]
    }
  },
  {
    "id": "treasure/3-0",
    "label": "Korb 4, fehlt: forest-stone",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-stone",
        "forest-berry",
        "forest-nut",
        "forest-apple"
      ],
      "missing": 0,
      "answer": "forest-stone",
      "choices": [
        "forest-stone",
        "forest-leaf",
        "forest-feather"
      ]
    }
  },
  {
    "id": "treasure/3-1",
    "label": "Korb 4, fehlt: forest-berry",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-stone",
        "forest-berry",
        "forest-nut",
        "forest-apple"
      ],
      "missing": 1,
      "answer": "forest-berry",
      "choices": [
        "forest-berry",
        "forest-feather",
        "forest-mushroom"
      ]
    }
  },
  {
    "id": "treasure/3-2",
    "label": "Korb 4, fehlt: forest-nut",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-stone",
        "forest-berry",
        "forest-nut",
        "forest-apple"
      ],
      "missing": 2,
      "answer": "forest-nut",
      "choices": [
        "forest-nut",
        "forest-mushroom",
        "forest-flower"
      ]
    }
  },
  {
    "id": "treasure/3-3",
    "label": "Korb 4, fehlt: forest-apple",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-stone",
        "forest-berry",
        "forest-nut",
        "forest-apple"
      ],
      "missing": 3,
      "answer": "forest-apple",
      "choices": [
        "forest-apple",
        "forest-flower",
        "forest-leaf"
      ]
    }
  },
  {
    "id": "treasure/4-0",
    "label": "Korb 5, fehlt: forest-berry",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-berry",
        "forest-nut",
        "forest-apple",
        "forest-flower"
      ],
      "missing": 0,
      "answer": "forest-berry",
      "choices": [
        "forest-berry",
        "forest-leaf",
        "forest-feather"
      ]
    }
  },
  {
    "id": "treasure/4-1",
    "label": "Korb 5, fehlt: forest-nut",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-berry",
        "forest-nut",
        "forest-apple",
        "forest-flower"
      ],
      "missing": 1,
      "answer": "forest-nut",
      "choices": [
        "forest-nut",
        "forest-feather",
        "forest-mushroom"
      ]
    }
  },
  {
    "id": "treasure/4-2",
    "label": "Korb 5, fehlt: forest-apple",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-berry",
        "forest-nut",
        "forest-apple",
        "forest-flower"
      ],
      "missing": 2,
      "answer": "forest-apple",
      "choices": [
        "forest-apple",
        "forest-mushroom",
        "forest-stone"
      ]
    }
  },
  {
    "id": "treasure/4-3",
    "label": "Korb 5, fehlt: forest-flower",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-berry",
        "forest-nut",
        "forest-apple",
        "forest-flower"
      ],
      "missing": 3,
      "answer": "forest-flower",
      "choices": [
        "forest-flower",
        "forest-stone",
        "forest-leaf"
      ]
    }
  },
  {
    "id": "treasure/5-0",
    "label": "Korb 6, fehlt: forest-nut",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-nut",
        "forest-apple",
        "forest-flower",
        "forest-leaf"
      ],
      "missing": 0,
      "answer": "forest-nut",
      "choices": [
        "forest-nut",
        "forest-feather",
        "forest-mushroom"
      ]
    }
  },
  {
    "id": "treasure/5-1",
    "label": "Korb 6, fehlt: forest-apple",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-nut",
        "forest-apple",
        "forest-flower",
        "forest-leaf"
      ],
      "missing": 1,
      "answer": "forest-apple",
      "choices": [
        "forest-apple",
        "forest-mushroom",
        "forest-stone"
      ]
    }
  },
  {
    "id": "treasure/5-2",
    "label": "Korb 6, fehlt: forest-flower",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-nut",
        "forest-apple",
        "forest-flower",
        "forest-leaf"
      ],
      "missing": 2,
      "answer": "forest-flower",
      "choices": [
        "forest-flower",
        "forest-stone",
        "forest-berry"
      ]
    }
  },
  {
    "id": "treasure/5-3",
    "label": "Korb 6, fehlt: forest-leaf",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-nut",
        "forest-apple",
        "forest-flower",
        "forest-leaf"
      ],
      "missing": 3,
      "answer": "forest-leaf",
      "choices": [
        "forest-leaf",
        "forest-berry",
        "forest-feather"
      ]
    }
  },
  {
    "id": "treasure/6-0",
    "label": "Korb 7, fehlt: forest-apple",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-apple",
        "forest-flower",
        "forest-leaf",
        "forest-feather"
      ],
      "missing": 0,
      "answer": "forest-apple",
      "choices": [
        "forest-apple",
        "forest-mushroom",
        "forest-stone"
      ]
    }
  },
  {
    "id": "treasure/6-1",
    "label": "Korb 7, fehlt: forest-flower",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-apple",
        "forest-flower",
        "forest-leaf",
        "forest-feather"
      ],
      "missing": 1,
      "answer": "forest-flower",
      "choices": [
        "forest-flower",
        "forest-stone",
        "forest-berry"
      ]
    }
  },
  {
    "id": "treasure/6-2",
    "label": "Korb 7, fehlt: forest-leaf",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-apple",
        "forest-flower",
        "forest-leaf",
        "forest-feather"
      ],
      "missing": 2,
      "answer": "forest-leaf",
      "choices": [
        "forest-leaf",
        "forest-berry",
        "forest-nut"
      ]
    }
  },
  {
    "id": "treasure/6-3",
    "label": "Korb 7, fehlt: forest-feather",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-apple",
        "forest-flower",
        "forest-leaf",
        "forest-feather"
      ],
      "missing": 3,
      "answer": "forest-feather",
      "choices": [
        "forest-feather",
        "forest-nut",
        "forest-mushroom"
      ]
    }
  },
  {
    "id": "treasure/7-0",
    "label": "Korb 8, fehlt: forest-flower",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-flower",
        "forest-leaf",
        "forest-feather",
        "forest-mushroom"
      ],
      "missing": 0,
      "answer": "forest-flower",
      "choices": [
        "forest-flower",
        "forest-stone",
        "forest-berry"
      ]
    }
  },
  {
    "id": "treasure/7-1",
    "label": "Korb 8, fehlt: forest-leaf",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-flower",
        "forest-leaf",
        "forest-feather",
        "forest-mushroom"
      ],
      "missing": 1,
      "answer": "forest-leaf",
      "choices": [
        "forest-leaf",
        "forest-berry",
        "forest-nut"
      ]
    }
  },
  {
    "id": "treasure/7-2",
    "label": "Korb 8, fehlt: forest-feather",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-flower",
        "forest-leaf",
        "forest-feather",
        "forest-mushroom"
      ],
      "missing": 2,
      "answer": "forest-feather",
      "choices": [
        "forest-feather",
        "forest-nut",
        "forest-apple"
      ]
    }
  },
  {
    "id": "treasure/7-3",
    "label": "Korb 8, fehlt: forest-mushroom",
    "question": {
      "kind": "treasure",
      "prompt": "Merke dir die vier Gegenstände.",
      "objects": [
        "forest-flower",
        "forest-leaf",
        "forest-feather",
        "forest-mushroom"
      ],
      "missing": 3,
      "answer": "forest-mushroom",
      "choices": [
        "forest-mushroom",
        "forest-apple",
        "forest-stone"
      ]
    }
  }
]
```
