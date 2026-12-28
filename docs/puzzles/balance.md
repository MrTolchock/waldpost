# Rechnungen ausgleichen

[Alle Rätsel](../PUZZLE-CATALOGUE.md) · [Shared blueprint](../PUZZLE-BLUEPRINT.md)

- Stabile Rätsel-ID: `balance`
- Host: owl
- Related competence: **MA.1.A.3 (Übung)** — Fehlende Zahlen finden, bis beide Seiten gleich viel sind
- Difficulty: Zahlen bis 20 auf zwei Seiten einer Waage; eine Zahl fehlt; höchstens zwei Karten je Seite
- Waldpost-Stufe: Stufe 1.3–2.1 (Zahlen und Rechnen); Regel: Fehlende Zahl bis 10: 1.3; bis 20 ohne Zehnerübergang: 1.3; mit Zehnerübergang: 1.4; Rechnung auf beiden Seiten bis 10: 1.4; bis 20: 2.1; Verteilung: 1.3 × 9, 1.4 × 12, 2.1 × 7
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
| `balance/8=5` | 8 = 5 + ? — Mach beide Seiten gleich schwer. | 3 | 1.3 |
| `balance/9=6` | 9 = 6 + ? — Mach beide Seiten gleich schwer. | 3 | 1.3 |
| `balance/7=3` | 7 = 3 + ? — Mach beide Seiten gleich schwer. | 4 | 1.3 |
| `balance/10=6` | 10 = 6 + ? — Mach beide Seiten gleich schwer. | 4 | 1.3 |
| `balance/6=2` | 6 = 2 + ? — Mach beide Seiten gleich schwer. | 4 | 1.3 |
| `balance/10=3` | 10 = 3 + ? — Mach beide Seiten gleich schwer. | 7 | 1.3 |
| `balance/12=8` | 12 = 8 + ? — Mach beide Seiten gleich schwer. | 4 | 1.4 |
| `balance/15=9` | 15 = 9 + ? — Mach beide Seiten gleich schwer. | 6 | 1.4 |
| `balance/13=10` | 13 = 10 + ? — Mach beide Seiten gleich schwer. | 3 | 1.3 |
| `balance/17=12` | 17 = 12 + ? — Mach beide Seiten gleich schwer. | 5 | 1.3 |
| `balance/18=15` | 18 = 15 + ? — Mach beide Seiten gleich schwer. | 3 | 1.3 |
| `balance/14=6` | 14 = 6 + ? — Mach beide Seiten gleich schwer. | 8 | 1.4 |
| `balance/16=9` | 16 = 9 + ? — Mach beide Seiten gleich schwer. | 7 | 1.4 |
| `balance/13=9` | 13 = 9 + ? — Mach beide Seiten gleich schwer. | 4 | 1.4 |
| `balance/11=7` | 11 = 7 + ? — Mach beide Seiten gleich schwer. | 4 | 1.4 |
| `balance/3+4=5` | 3 + 4 = 5 + ? — Mach beide Seiten gleich schwer. | 2 | 1.4 |
| `balance/6+2=4` | 6 + 2 = 4 + ? — Mach beide Seiten gleich schwer. | 4 | 1.4 |
| `balance/5+5=3` | 5 + 5 = 3 + ? — Mach beide Seiten gleich schwer. | 7 | 1.4 |
| `balance/1+6=4` | 1 + 6 = 4 + ? — Mach beide Seiten gleich schwer. | 3 | 1.4 |
| `balance/4+5=7` | 4 + 5 = 7 + ? — Mach beide Seiten gleich schwer. | 2 | 1.4 |
| `balance/2+7=6` | 2 + 7 = 6 + ? — Mach beide Seiten gleich schwer. | 3 | 1.4 |
| `balance/8+4=6` | 8 + 4 = 6 + ? — Mach beide Seiten gleich schwer. | 6 | 2.1 |
| `balance/7+7=10` | 7 + 7 = 10 + ? — Mach beide Seiten gleich schwer. | 4 | 2.1 |
| `balance/9+6=8` | 9 + 6 = 8 + ? — Mach beide Seiten gleich schwer. | 7 | 2.1 |
| `balance/12+3=9` | 12 + 3 = 9 + ? — Mach beide Seiten gleich schwer. | 6 | 2.1 |
| `balance/6+5=9` | 6 + 5 = 9 + ? — Mach beide Seiten gleich schwer. | 2 | 2.1 |
| `balance/9+4=7` | 9 + 4 = 7 + ? — Mach beide Seiten gleich schwer. | 6 | 2.1 |
| `balance/8+8=9` | 8 + 8 = 9 + ? — Mach beide Seiten gleich schwer. | 7 | 2.1 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "balance/8=5",
    "label": "8 = 5 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        8
      ],
      "right": [
        5
      ],
      "answer": 3,
      "choices": [
        3,
        4,
        5
      ]
    }
  },
  {
    "id": "balance/9=6",
    "label": "9 = 6 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        9
      ],
      "right": [
        6
      ],
      "answer": 3,
      "choices": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "balance/7=3",
    "label": "7 = 3 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        7
      ],
      "right": [
        3
      ],
      "answer": 4,
      "choices": [
        3,
        4,
        5
      ]
    }
  },
  {
    "id": "balance/10=6",
    "label": "10 = 6 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        10
      ],
      "right": [
        6
      ],
      "answer": 4,
      "choices": [
        3,
        4,
        5
      ]
    }
  },
  {
    "id": "balance/6=2",
    "label": "6 = 2 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        6
      ],
      "right": [
        2
      ],
      "answer": 4,
      "choices": [
        4,
        5,
        6
      ]
    }
  },
  {
    "id": "balance/10=3",
    "label": "10 = 3 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        10
      ],
      "right": [
        3
      ],
      "answer": 7,
      "choices": [
        5,
        6,
        7
      ]
    }
  },
  {
    "id": "balance/12=8",
    "label": "12 = 8 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        12
      ],
      "right": [
        8
      ],
      "answer": 4,
      "choices": [
        2,
        3,
        4
      ]
    }
  },
  {
    "id": "balance/15=9",
    "label": "15 = 9 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        15
      ],
      "right": [
        9
      ],
      "answer": 6,
      "choices": [
        5,
        6,
        7
      ]
    }
  },
  {
    "id": "balance/13=10",
    "label": "13 = 10 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        13
      ],
      "right": [
        10
      ],
      "answer": 3,
      "choices": [
        3,
        4,
        5
      ]
    }
  },
  {
    "id": "balance/17=12",
    "label": "17 = 12 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        17
      ],
      "right": [
        12
      ],
      "answer": 5,
      "choices": [
        5,
        6,
        7
      ]
    }
  },
  {
    "id": "balance/18=15",
    "label": "18 = 15 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        18
      ],
      "right": [
        15
      ],
      "answer": 3,
      "choices": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "balance/14=6",
    "label": "14 = 6 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        14
      ],
      "right": [
        6
      ],
      "answer": 8,
      "choices": [
        7,
        8,
        9
      ]
    }
  },
  {
    "id": "balance/16=9",
    "label": "16 = 9 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        16
      ],
      "right": [
        9
      ],
      "answer": 7,
      "choices": [
        6,
        7,
        8
      ]
    }
  },
  {
    "id": "balance/13=9",
    "label": "13 = 9 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        13
      ],
      "right": [
        9
      ],
      "answer": 4,
      "choices": [
        4,
        5,
        6
      ]
    }
  },
  {
    "id": "balance/11=7",
    "label": "11 = 7 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        11
      ],
      "right": [
        7
      ],
      "answer": 4,
      "choices": [
        2,
        3,
        4
      ]
    }
  },
  {
    "id": "balance/3+4=5",
    "label": "3 + 4 = 5 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        3,
        4
      ],
      "right": [
        5
      ],
      "answer": 2,
      "choices": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "balance/6+2=4",
    "label": "6 + 2 = 4 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        6,
        2
      ],
      "right": [
        4
      ],
      "answer": 4,
      "choices": [
        3,
        4,
        5
      ]
    }
  },
  {
    "id": "balance/5+5=3",
    "label": "5 + 5 = 3 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        5,
        5
      ],
      "right": [
        3
      ],
      "answer": 7,
      "choices": [
        7,
        8,
        9
      ]
    }
  },
  {
    "id": "balance/1+6=4",
    "label": "1 + 6 = 4 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        1,
        6
      ],
      "right": [
        4
      ],
      "answer": 3,
      "choices": [
        3,
        4,
        5
      ]
    }
  },
  {
    "id": "balance/4+5=7",
    "label": "4 + 5 = 7 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        4,
        5
      ],
      "right": [
        7
      ],
      "answer": 2,
      "choices": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "balance/2+7=6",
    "label": "2 + 7 = 6 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        2,
        7
      ],
      "right": [
        6
      ],
      "answer": 3,
      "choices": [
        2,
        3,
        4
      ]
    }
  },
  {
    "id": "balance/8+4=6",
    "label": "8 + 4 = 6 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        8,
        4
      ],
      "right": [
        6
      ],
      "answer": 6,
      "choices": [
        5,
        6,
        7
      ]
    }
  },
  {
    "id": "balance/7+7=10",
    "label": "7 + 7 = 10 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        7,
        7
      ],
      "right": [
        10
      ],
      "answer": 4,
      "choices": [
        4,
        5,
        6
      ]
    }
  },
  {
    "id": "balance/9+6=8",
    "label": "9 + 6 = 8 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        9,
        6
      ],
      "right": [
        8
      ],
      "answer": 7,
      "choices": [
        5,
        6,
        7
      ]
    }
  },
  {
    "id": "balance/12+3=9",
    "label": "12 + 3 = 9 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        12,
        3
      ],
      "right": [
        9
      ],
      "answer": 6,
      "choices": [
        4,
        5,
        6
      ]
    }
  },
  {
    "id": "balance/6+5=9",
    "label": "6 + 5 = 9 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        6,
        5
      ],
      "right": [
        9
      ],
      "answer": 2,
      "choices": [
        1,
        2,
        3
      ]
    }
  },
  {
    "id": "balance/9+4=7",
    "label": "9 + 4 = 7 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        9,
        4
      ],
      "right": [
        7
      ],
      "answer": 6,
      "choices": [
        6,
        7,
        8
      ]
    }
  },
  {
    "id": "balance/8+8=9",
    "label": "8 + 8 = 9 + ?",
    "question": {
      "kind": "balance",
      "prompt": "Mach beide Seiten gleich schwer.",
      "left": [
        8,
        8
      ],
      "right": [
        9
      ],
      "answer": 7,
      "choices": [
        7,
        8,
        9
      ]
    }
  }
]
```
