# Mengen verteilen

[Alle Rätsel](../PUZZLE-CATALOGUE.md) · [Shared blueprint](../PUZZLE-BLUEPRINT.md)

- Stabile Rätsel-ID: `picnic`
- Host: frog
- Related competence: **MA.1.A.4.a (Übung)** — Eins zu eins gerecht verteilen
- Difficulty: 2–4 Freunde, höchstens 20 Beeren. Leicht: gerecht verteilen. Danach: lesen, wer wie viele bekommt («2 mehr als», «doppelt so viele», drei Freunde), und alle Beeren so verteilen; erst das Häkchen prüft
- Waldpost-Stufe: Stufe 1.2–2.2 (Zahlen und Rechnen); Regel: Bis 10 Beeren gerecht verteilen: 1.2; 11–20: 1.3; lesen und verteilen mit «mehr/weniger als»: 1.4, mit «doppelt/halb so viele»: 2.1, mit drei Freunden: 2.2; Verteilung: 1.2 × 14, 1.3 × 11, 1.4 × 10, 2.1 × 10, 2.2 × 10
- Pool: 55 Aufgaben; eine Runde enthält fünf.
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
| `picnic/2-1` | 2 Freunde, 2 Beeren — Teile alle Beeren gerecht auf. | 1 | 1.2 |
| `picnic/2-2` | 2 Freunde, 4 Beeren — Teile alle Beeren gerecht auf. | 2 | 1.2 |
| `picnic/2-3` | 2 Freunde, 6 Beeren — Teile alle Beeren gerecht auf. | 3 | 1.2 |
| `picnic/2-4` | 2 Freunde, 8 Beeren — Teile alle Beeren gerecht auf. | 4 | 1.2 |
| `picnic/2-5` | 2 Freunde, 10 Beeren — Teile alle Beeren gerecht auf. | 5 | 1.2 |
| `picnic/2-6` | 2 Freunde, 12 Beeren — Teile alle Beeren gerecht auf. | 6 | 1.3 |
| `picnic/2-7` | 2 Freunde, 14 Beeren — Teile alle Beeren gerecht auf. | 7 | 1.3 |
| `picnic/2-8` | 2 Freunde, 16 Beeren — Teile alle Beeren gerecht auf. | 8 | 1.3 |
| `picnic/2-9` | 2 Freunde, 18 Beeren — Teile alle Beeren gerecht auf. | 9 | 1.3 |
| `picnic/2-10` | 2 Freunde, 20 Beeren — Teile alle Beeren gerecht auf. | 10 | 1.3 |
| `picnic/3-1` | 3 Freunde, 3 Beeren — Teile alle Beeren gerecht auf. | 1 | 1.2 |
| `picnic/3-2` | 3 Freunde, 6 Beeren — Teile alle Beeren gerecht auf. | 2 | 1.2 |
| `picnic/3-3` | 3 Freunde, 9 Beeren — Teile alle Beeren gerecht auf. | 3 | 1.2 |
| `picnic/3-4` | 3 Freunde, 12 Beeren — Teile alle Beeren gerecht auf. | 4 | 1.3 |
| `picnic/3-5` | 3 Freunde, 15 Beeren — Teile alle Beeren gerecht auf. | 5 | 1.3 |
| `picnic/3-6` | 3 Freunde, 18 Beeren — Teile alle Beeren gerecht auf. | 6 | 1.3 |
| `picnic/4-1` | 4 Freunde, 4 Beeren — Teile alle Beeren gerecht auf. | 1 | 1.2 |
| `picnic/4-2` | 4 Freunde, 8 Beeren — Teile alle Beeren gerecht auf. | 2 | 1.2 |
| `picnic/4-3` | 4 Freunde, 12 Beeren — Teile alle Beeren gerecht auf. | 3 | 1.3 |
| `picnic/4-4` | 4 Freunde, 16 Beeren — Teile alle Beeren gerecht auf. | 4 | 1.3 |
| `picnic/4-5` | 4 Freunde, 20 Beeren — Teile alle Beeren gerecht auf. | 5 | 1.3 |
| `picnic/mehr-0` | 4 Beeren: Der Fuchs bekommt 2 Beeren mehr als die Maus. — Der Fuchs bekommt 2 Beeren mehr als die Maus. | [3,1] | 1.4 |
| `picnic/mehr-1` | 5 Beeren: Das Reh bekommt 1 Beere mehr als die Blaumeise. — Das Reh bekommt 1 Beere mehr als die Blaumeise. | [3,2] | 1.4 |
| `picnic/mehr-2` | 6 Beeren: Die Maus bekommt 2 Beeren mehr als der Fuchs. — Die Maus bekommt 2 Beeren mehr als der Fuchs. | [4,2] | 1.4 |
| `picnic/mehr-3` | 8 Beeren: Der Fuchs bekommt 2 Beeren mehr als das Reh. — Der Fuchs bekommt 2 Beeren mehr als das Reh. | [5,3] | 1.4 |
| `picnic/mehr-4` | 7 Beeren: Die Blaumeise bekommt 1 Beere mehr als die Maus. — Die Blaumeise bekommt 1 Beere mehr als die Maus. | [4,3] | 1.4 |
| `picnic/mehr-5` | 7 Beeren: Das Reh bekommt 3 Beeren mehr als der Fuchs. — Das Reh bekommt 3 Beeren mehr als der Fuchs. | [5,2] | 1.4 |
| `picnic/weniger-0` | 6 Beeren: Die Maus bekommt 2 Beeren weniger als der Fuchs. — Die Maus bekommt 2 Beeren weniger als der Fuchs. | [4,2] | 1.4 |
| `picnic/weniger-1` | 10 Beeren: Die Blaumeise bekommt 2 Beeren weniger als das Reh. — Die Blaumeise bekommt 2 Beeren weniger als das Reh. | [6,4] | 1.4 |
| `picnic/weniger-2` | 9 Beeren: Das Reh bekommt 3 Beeren weniger als die Maus. — Das Reh bekommt 3 Beeren weniger als die Maus. | [6,3] | 1.4 |
| `picnic/weniger-3` | 8 Beeren: Der Fuchs bekommt 4 Beeren weniger als die Blaumeise. — Der Fuchs bekommt 4 Beeren weniger als die Blaumeise. | [6,2] | 1.4 |
| `picnic/doppelt-0` | 6 Beeren: Der Fuchs bekommt doppelt so viele Beeren wie die Maus. — Der Fuchs bekommt doppelt so viele Beeren wie die Maus. | [4,2] | 2.1 |
| `picnic/doppelt-1` | 9 Beeren: Das Reh bekommt doppelt so viele Beeren wie der Fuchs. — Das Reh bekommt doppelt so viele Beeren wie der Fuchs. | [6,3] | 2.1 |
| `picnic/doppelt-2` | 12 Beeren: Die Maus bekommt doppelt so viele Beeren wie die Blaumeise. — Die Maus bekommt doppelt so viele Beeren wie die Blaumeise. | [8,4] | 2.1 |
| `picnic/doppelt-3` | 3 Beeren: Die Blaumeise bekommt doppelt so viele Beeren wie das Reh. — Die Blaumeise bekommt doppelt so viele Beeren wie das Reh. | [2,1] | 2.1 |
| `picnic/doppelt-4` | 12 Beeren: Das Reh bekommt doppelt so viele Beeren wie die Maus. — Das Reh bekommt doppelt so viele Beeren wie die Maus. | [8,4] | 2.1 |
| `picnic/halb-0` | 6 Beeren: Die Blaumeise bekommt halb so viele Beeren wie das Reh. — Die Blaumeise bekommt halb so viele Beeren wie das Reh. | [4,2] | 2.1 |
| `picnic/halb-1` | 9 Beeren: Das Reh bekommt halb so viele Beeren wie der Fuchs. — Das Reh bekommt halb so viele Beeren wie der Fuchs. | [6,3] | 2.1 |
| `picnic/halb-2` | 3 Beeren: Der Fuchs bekommt halb so viele Beeren wie die Maus. — Der Fuchs bekommt halb so viele Beeren wie die Maus. | [2,1] | 2.1 |
| `picnic/halb-3` | 9 Beeren: Die Maus bekommt halb so viele Beeren wie die Blaumeise. — Die Maus bekommt halb so viele Beeren wie die Blaumeise. | [6,3] | 2.1 |
| `picnic/halb-4` | 12 Beeren: Die Blaumeise bekommt halb so viele Beeren wie der Fuchs. — Die Blaumeise bekommt halb so viele Beeren wie der Fuchs. | [8,4] | 2.1 |
| `picnic/rest-0` | 10 Beeren: Der Fuchs bekommt 4 Beeren. Die Maus und die Blaumeise bekommen gleich viele. — Der Fuchs bekommt 4 Beeren. Die Maus und die Blaumeise bekommen gleich viele. | [4,3,3] | 2.2 |
| `picnic/rest-1` | 8 Beeren: Das Reh bekommt 2 Beeren. Der Fuchs und die Maus bekommen gleich viele. — Das Reh bekommt 2 Beeren. Der Fuchs und die Maus bekommen gleich viele. | [2,3,3] | 2.2 |
| `picnic/rest-2` | 9 Beeren: Die Maus bekommt 5 Beeren. Die Blaumeise und das Reh bekommen gleich viele. — Die Maus bekommt 5 Beeren. Die Blaumeise und das Reh bekommen gleich viele. | [5,2,2] | 2.2 |
| `picnic/rest-3` | 7 Beeren: Die Blaumeise bekommt 1 Beere. Der Fuchs und das Reh bekommen gleich viele. — Die Blaumeise bekommt 1 Beere. Der Fuchs und das Reh bekommen gleich viele. | [1,3,3] | 2.2 |
| `picnic/rest-4` | 11 Beeren: Der Fuchs bekommt 3 Beeren. Die Maus und das Reh bekommen gleich viele. — Der Fuchs bekommt 3 Beeren. Die Maus und das Reh bekommen gleich viele. | [3,4,4] | 2.2 |
| `picnic/rest-5` | 10 Beeren: Das Reh bekommt 6 Beeren. Die Maus und die Blaumeise bekommen gleich viele. — Das Reh bekommt 6 Beeren. Die Maus und die Blaumeise bekommen gleich viele. | [6,2,2] | 2.2 |
| `picnic/rest-6` | 10 Beeren: Die Maus bekommt 2 Beeren. Der Fuchs und das Reh bekommen gleich viele. — Die Maus bekommt 2 Beeren. Der Fuchs und das Reh bekommen gleich viele. | [2,4,4] | 2.2 |
| `picnic/rest-7` | 11 Beeren: Die Blaumeise bekommt 5 Beeren. Die Maus und der Fuchs bekommen gleich viele. — Die Blaumeise bekommt 5 Beeren. Die Maus und der Fuchs bekommen gleich viele. | [5,3,3] | 2.2 |
| `picnic/rest-8` | 9 Beeren: Der Fuchs bekommt 1 Beere. Die Blaumeise und das Reh bekommen gleich viele. — Der Fuchs bekommt 1 Beere. Die Blaumeise und das Reh bekommen gleich viele. | [1,4,4] | 2.2 |
| `picnic/rest-9` | 8 Beeren: Das Reh bekommt 4 Beeren. Der Fuchs und die Blaumeise bekommen gleich viele. — Das Reh bekommt 4 Beeren. Der Fuchs und die Blaumeise bekommen gleich viele. | [4,2,2] | 2.2 |
| `picnic/started-2-3` | Begonnenes Picknick: 2 × 3 — Teile alle Beeren gerecht auf. | 3 | 1.2 |
| `picnic/started-2-4` | Begonnenes Picknick: 2 × 4 — Teile alle Beeren gerecht auf. | 4 | 1.2 |
| `picnic/started-3-2` | Begonnenes Picknick: 3 × 2 — Teile alle Beeren gerecht auf. | 2 | 1.2 |
| `picnic/started-4-2` | Begonnenes Picknick: 4 × 2 — Teile alle Beeren gerecht auf. | 2 | 1.2 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "picnic/2-1",
    "label": "2 Freunde, 2 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 1,
      "total": 2,
      "answer": 1
    }
  },
  {
    "id": "picnic/2-2",
    "label": "2 Freunde, 4 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 2,
      "total": 4,
      "answer": 2
    }
  },
  {
    "id": "picnic/2-3",
    "label": "2 Freunde, 6 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 3,
      "total": 6,
      "answer": 3
    }
  },
  {
    "id": "picnic/2-4",
    "label": "2 Freunde, 8 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 4,
      "total": 8,
      "answer": 4
    }
  },
  {
    "id": "picnic/2-5",
    "label": "2 Freunde, 10 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 5,
      "total": 10,
      "answer": 5
    }
  },
  {
    "id": "picnic/2-6",
    "label": "2 Freunde, 12 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 6,
      "total": 12,
      "answer": 6
    }
  },
  {
    "id": "picnic/2-7",
    "label": "2 Freunde, 14 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 7,
      "total": 14,
      "answer": 7
    }
  },
  {
    "id": "picnic/2-8",
    "label": "2 Freunde, 16 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 8,
      "total": 16,
      "answer": 8
    }
  },
  {
    "id": "picnic/2-9",
    "label": "2 Freunde, 18 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 9,
      "total": 18,
      "answer": 9
    }
  },
  {
    "id": "picnic/2-10",
    "label": "2 Freunde, 20 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 10,
      "total": 20,
      "answer": 10
    }
  },
  {
    "id": "picnic/3-1",
    "label": "3 Freunde, 3 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 3,
      "each": 1,
      "total": 3,
      "answer": 1
    }
  },
  {
    "id": "picnic/3-2",
    "label": "3 Freunde, 6 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 3,
      "each": 2,
      "total": 6,
      "answer": 2
    }
  },
  {
    "id": "picnic/3-3",
    "label": "3 Freunde, 9 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 3,
      "each": 3,
      "total": 9,
      "answer": 3
    }
  },
  {
    "id": "picnic/3-4",
    "label": "3 Freunde, 12 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 3,
      "each": 4,
      "total": 12,
      "answer": 4
    }
  },
  {
    "id": "picnic/3-5",
    "label": "3 Freunde, 15 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 3,
      "each": 5,
      "total": 15,
      "answer": 5
    }
  },
  {
    "id": "picnic/3-6",
    "label": "3 Freunde, 18 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 3,
      "each": 6,
      "total": 18,
      "answer": 6
    }
  },
  {
    "id": "picnic/4-1",
    "label": "4 Freunde, 4 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 4,
      "each": 1,
      "total": 4,
      "answer": 1
    }
  },
  {
    "id": "picnic/4-2",
    "label": "4 Freunde, 8 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 4,
      "each": 2,
      "total": 8,
      "answer": 2
    }
  },
  {
    "id": "picnic/4-3",
    "label": "4 Freunde, 12 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 4,
      "each": 3,
      "total": 12,
      "answer": 3
    }
  },
  {
    "id": "picnic/4-4",
    "label": "4 Freunde, 16 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 4,
      "each": 4,
      "total": 16,
      "answer": 4
    }
  },
  {
    "id": "picnic/4-5",
    "label": "4 Freunde, 20 Beeren",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 4,
      "each": 5,
      "total": 20,
      "answer": 5
    }
  },
  {
    "id": "picnic/mehr-0",
    "label": "4 Beeren: Der Fuchs bekommt 2 Beeren mehr als die Maus.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Der Fuchs bekommt 2 Beeren mehr als die Maus.",
      "guests": [
        "fox",
        "mouse"
      ],
      "goal": [
        3,
        1
      ],
      "friends": 2,
      "total": 4,
      "answer": [
        3,
        1
      ]
    }
  },
  {
    "id": "picnic/mehr-1",
    "label": "5 Beeren: Das Reh bekommt 1 Beere mehr als die Blaumeise.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Das Reh bekommt 1 Beere mehr als die Blaumeise.",
      "guests": [
        "deer",
        "bird"
      ],
      "goal": [
        3,
        2
      ],
      "friends": 2,
      "total": 5,
      "answer": [
        3,
        2
      ]
    }
  },
  {
    "id": "picnic/mehr-2",
    "label": "6 Beeren: Die Maus bekommt 2 Beeren mehr als der Fuchs.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Maus bekommt 2 Beeren mehr als der Fuchs.",
      "guests": [
        "mouse",
        "fox"
      ],
      "goal": [
        4,
        2
      ],
      "friends": 2,
      "total": 6,
      "answer": [
        4,
        2
      ]
    }
  },
  {
    "id": "picnic/mehr-3",
    "label": "8 Beeren: Der Fuchs bekommt 2 Beeren mehr als das Reh.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Der Fuchs bekommt 2 Beeren mehr als das Reh.",
      "guests": [
        "fox",
        "deer"
      ],
      "goal": [
        5,
        3
      ],
      "friends": 2,
      "total": 8,
      "answer": [
        5,
        3
      ]
    }
  },
  {
    "id": "picnic/mehr-4",
    "label": "7 Beeren: Die Blaumeise bekommt 1 Beere mehr als die Maus.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Blaumeise bekommt 1 Beere mehr als die Maus.",
      "guests": [
        "bird",
        "mouse"
      ],
      "goal": [
        4,
        3
      ],
      "friends": 2,
      "total": 7,
      "answer": [
        4,
        3
      ]
    }
  },
  {
    "id": "picnic/mehr-5",
    "label": "7 Beeren: Das Reh bekommt 3 Beeren mehr als der Fuchs.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Das Reh bekommt 3 Beeren mehr als der Fuchs.",
      "guests": [
        "deer",
        "fox"
      ],
      "goal": [
        5,
        2
      ],
      "friends": 2,
      "total": 7,
      "answer": [
        5,
        2
      ]
    }
  },
  {
    "id": "picnic/weniger-0",
    "label": "6 Beeren: Die Maus bekommt 2 Beeren weniger als der Fuchs.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Maus bekommt 2 Beeren weniger als der Fuchs.",
      "guests": [
        "fox",
        "mouse"
      ],
      "goal": [
        4,
        2
      ],
      "friends": 2,
      "total": 6,
      "answer": [
        4,
        2
      ]
    }
  },
  {
    "id": "picnic/weniger-1",
    "label": "10 Beeren: Die Blaumeise bekommt 2 Beeren weniger als das Reh.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Blaumeise bekommt 2 Beeren weniger als das Reh.",
      "guests": [
        "deer",
        "bird"
      ],
      "goal": [
        6,
        4
      ],
      "friends": 2,
      "total": 10,
      "answer": [
        6,
        4
      ]
    }
  },
  {
    "id": "picnic/weniger-2",
    "label": "9 Beeren: Das Reh bekommt 3 Beeren weniger als die Maus.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Das Reh bekommt 3 Beeren weniger als die Maus.",
      "guests": [
        "mouse",
        "deer"
      ],
      "goal": [
        6,
        3
      ],
      "friends": 2,
      "total": 9,
      "answer": [
        6,
        3
      ]
    }
  },
  {
    "id": "picnic/weniger-3",
    "label": "8 Beeren: Der Fuchs bekommt 4 Beeren weniger als die Blaumeise.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Der Fuchs bekommt 4 Beeren weniger als die Blaumeise.",
      "guests": [
        "bird",
        "fox"
      ],
      "goal": [
        6,
        2
      ],
      "friends": 2,
      "total": 8,
      "answer": [
        6,
        2
      ]
    }
  },
  {
    "id": "picnic/doppelt-0",
    "label": "6 Beeren: Der Fuchs bekommt doppelt so viele Beeren wie die Maus.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Der Fuchs bekommt doppelt so viele Beeren wie die Maus.",
      "guests": [
        "fox",
        "mouse"
      ],
      "goal": [
        4,
        2
      ],
      "friends": 2,
      "total": 6,
      "answer": [
        4,
        2
      ]
    }
  },
  {
    "id": "picnic/doppelt-1",
    "label": "9 Beeren: Das Reh bekommt doppelt so viele Beeren wie der Fuchs.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Das Reh bekommt doppelt so viele Beeren wie der Fuchs.",
      "guests": [
        "deer",
        "fox"
      ],
      "goal": [
        6,
        3
      ],
      "friends": 2,
      "total": 9,
      "answer": [
        6,
        3
      ]
    }
  },
  {
    "id": "picnic/doppelt-2",
    "label": "12 Beeren: Die Maus bekommt doppelt so viele Beeren wie die Blaumeise.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Maus bekommt doppelt so viele Beeren wie die Blaumeise.",
      "guests": [
        "mouse",
        "bird"
      ],
      "goal": [
        8,
        4
      ],
      "friends": 2,
      "total": 12,
      "answer": [
        8,
        4
      ]
    }
  },
  {
    "id": "picnic/doppelt-3",
    "label": "3 Beeren: Die Blaumeise bekommt doppelt so viele Beeren wie das Reh.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Blaumeise bekommt doppelt so viele Beeren wie das Reh.",
      "guests": [
        "bird",
        "deer"
      ],
      "goal": [
        2,
        1
      ],
      "friends": 2,
      "total": 3,
      "answer": [
        2,
        1
      ]
    }
  },
  {
    "id": "picnic/doppelt-4",
    "label": "12 Beeren: Das Reh bekommt doppelt so viele Beeren wie die Maus.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Das Reh bekommt doppelt so viele Beeren wie die Maus.",
      "guests": [
        "deer",
        "mouse"
      ],
      "goal": [
        8,
        4
      ],
      "friends": 2,
      "total": 12,
      "answer": [
        8,
        4
      ]
    }
  },
  {
    "id": "picnic/halb-0",
    "label": "6 Beeren: Die Blaumeise bekommt halb so viele Beeren wie das Reh.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Blaumeise bekommt halb so viele Beeren wie das Reh.",
      "guests": [
        "deer",
        "bird"
      ],
      "goal": [
        4,
        2
      ],
      "friends": 2,
      "total": 6,
      "answer": [
        4,
        2
      ]
    }
  },
  {
    "id": "picnic/halb-1",
    "label": "9 Beeren: Das Reh bekommt halb so viele Beeren wie der Fuchs.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Das Reh bekommt halb so viele Beeren wie der Fuchs.",
      "guests": [
        "fox",
        "deer"
      ],
      "goal": [
        6,
        3
      ],
      "friends": 2,
      "total": 9,
      "answer": [
        6,
        3
      ]
    }
  },
  {
    "id": "picnic/halb-2",
    "label": "3 Beeren: Der Fuchs bekommt halb so viele Beeren wie die Maus.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Der Fuchs bekommt halb so viele Beeren wie die Maus.",
      "guests": [
        "mouse",
        "fox"
      ],
      "goal": [
        2,
        1
      ],
      "friends": 2,
      "total": 3,
      "answer": [
        2,
        1
      ]
    }
  },
  {
    "id": "picnic/halb-3",
    "label": "9 Beeren: Die Maus bekommt halb so viele Beeren wie die Blaumeise.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Maus bekommt halb so viele Beeren wie die Blaumeise.",
      "guests": [
        "bird",
        "mouse"
      ],
      "goal": [
        6,
        3
      ],
      "friends": 2,
      "total": 9,
      "answer": [
        6,
        3
      ]
    }
  },
  {
    "id": "picnic/halb-4",
    "label": "12 Beeren: Die Blaumeise bekommt halb so viele Beeren wie der Fuchs.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Blaumeise bekommt halb so viele Beeren wie der Fuchs.",
      "guests": [
        "fox",
        "bird"
      ],
      "goal": [
        8,
        4
      ],
      "friends": 2,
      "total": 12,
      "answer": [
        8,
        4
      ]
    }
  },
  {
    "id": "picnic/rest-0",
    "label": "10 Beeren: Der Fuchs bekommt 4 Beeren. Die Maus und die Blaumeise bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Der Fuchs bekommt 4 Beeren. Die Maus und die Blaumeise bekommen gleich viele.",
      "guests": [
        "fox",
        "mouse",
        "bird"
      ],
      "goal": [
        4,
        3,
        3
      ],
      "friends": 3,
      "total": 10,
      "answer": [
        4,
        3,
        3
      ]
    }
  },
  {
    "id": "picnic/rest-1",
    "label": "8 Beeren: Das Reh bekommt 2 Beeren. Der Fuchs und die Maus bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Das Reh bekommt 2 Beeren. Der Fuchs und die Maus bekommen gleich viele.",
      "guests": [
        "deer",
        "fox",
        "mouse"
      ],
      "goal": [
        2,
        3,
        3
      ],
      "friends": 3,
      "total": 8,
      "answer": [
        2,
        3,
        3
      ]
    }
  },
  {
    "id": "picnic/rest-2",
    "label": "9 Beeren: Die Maus bekommt 5 Beeren. Die Blaumeise und das Reh bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Maus bekommt 5 Beeren. Die Blaumeise und das Reh bekommen gleich viele.",
      "guests": [
        "mouse",
        "bird",
        "deer"
      ],
      "goal": [
        5,
        2,
        2
      ],
      "friends": 3,
      "total": 9,
      "answer": [
        5,
        2,
        2
      ]
    }
  },
  {
    "id": "picnic/rest-3",
    "label": "7 Beeren: Die Blaumeise bekommt 1 Beere. Der Fuchs und das Reh bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Blaumeise bekommt 1 Beere. Der Fuchs und das Reh bekommen gleich viele.",
      "guests": [
        "bird",
        "fox",
        "deer"
      ],
      "goal": [
        1,
        3,
        3
      ],
      "friends": 3,
      "total": 7,
      "answer": [
        1,
        3,
        3
      ]
    }
  },
  {
    "id": "picnic/rest-4",
    "label": "11 Beeren: Der Fuchs bekommt 3 Beeren. Die Maus und das Reh bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Der Fuchs bekommt 3 Beeren. Die Maus und das Reh bekommen gleich viele.",
      "guests": [
        "fox",
        "mouse",
        "deer"
      ],
      "goal": [
        3,
        4,
        4
      ],
      "friends": 3,
      "total": 11,
      "answer": [
        3,
        4,
        4
      ]
    }
  },
  {
    "id": "picnic/rest-5",
    "label": "10 Beeren: Das Reh bekommt 6 Beeren. Die Maus und die Blaumeise bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Das Reh bekommt 6 Beeren. Die Maus und die Blaumeise bekommen gleich viele.",
      "guests": [
        "deer",
        "mouse",
        "bird"
      ],
      "goal": [
        6,
        2,
        2
      ],
      "friends": 3,
      "total": 10,
      "answer": [
        6,
        2,
        2
      ]
    }
  },
  {
    "id": "picnic/rest-6",
    "label": "10 Beeren: Die Maus bekommt 2 Beeren. Der Fuchs und das Reh bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Maus bekommt 2 Beeren. Der Fuchs und das Reh bekommen gleich viele.",
      "guests": [
        "mouse",
        "fox",
        "deer"
      ],
      "goal": [
        2,
        4,
        4
      ],
      "friends": 3,
      "total": 10,
      "answer": [
        2,
        4,
        4
      ]
    }
  },
  {
    "id": "picnic/rest-7",
    "label": "11 Beeren: Die Blaumeise bekommt 5 Beeren. Die Maus und der Fuchs bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Die Blaumeise bekommt 5 Beeren. Die Maus und der Fuchs bekommen gleich viele.",
      "guests": [
        "bird",
        "mouse",
        "fox"
      ],
      "goal": [
        5,
        3,
        3
      ],
      "friends": 3,
      "total": 11,
      "answer": [
        5,
        3,
        3
      ]
    }
  },
  {
    "id": "picnic/rest-8",
    "label": "9 Beeren: Der Fuchs bekommt 1 Beere. Die Blaumeise und das Reh bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Der Fuchs bekommt 1 Beere. Die Blaumeise und das Reh bekommen gleich viele.",
      "guests": [
        "fox",
        "bird",
        "deer"
      ],
      "goal": [
        1,
        4,
        4
      ],
      "friends": 3,
      "total": 9,
      "answer": [
        1,
        4,
        4
      ]
    }
  },
  {
    "id": "picnic/rest-9",
    "label": "8 Beeren: Das Reh bekommt 4 Beeren. Der Fuchs und die Blaumeise bekommen gleich viele.",
    "question": {
      "kind": "picnic",
      "prompt": "Lies und verteile alle Beeren.",
      "text": "Das Reh bekommt 4 Beeren. Der Fuchs und die Blaumeise bekommen gleich viele.",
      "guests": [
        "deer",
        "fox",
        "bird"
      ],
      "goal": [
        4,
        2,
        2
      ],
      "friends": 3,
      "total": 8,
      "answer": [
        4,
        2,
        2
      ]
    }
  },
  {
    "id": "picnic/started-2-3",
    "label": "Begonnenes Picknick: 2 × 3",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 3,
      "total": 6,
      "plates": [
        1,
        0
      ],
      "answer": 3
    }
  },
  {
    "id": "picnic/started-2-4",
    "label": "Begonnenes Picknick: 2 × 4",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 2,
      "each": 4,
      "total": 8,
      "plates": [
        0,
        2
      ],
      "answer": 4
    }
  },
  {
    "id": "picnic/started-3-2",
    "label": "Begonnenes Picknick: 3 × 2",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 3,
      "each": 2,
      "total": 6,
      "plates": [
        1,
        0,
        0
      ],
      "answer": 2
    }
  },
  {
    "id": "picnic/started-4-2",
    "label": "Begonnenes Picknick: 4 × 2",
    "question": {
      "kind": "picnic",
      "prompt": "Teile alle Beeren gerecht auf.",
      "friends": 4,
      "each": 2,
      "total": 8,
      "plates": [
        0,
        1,
        0,
        1
      ],
      "answer": 2
    }
  }
]
```
