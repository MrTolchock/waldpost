# Reime erkennen

[Alle Rätsel](../PUZZLE-CATALOGUE.md) · [Shared blueprint](../PUZZLE-BLUEPRINT.md)

- Stabile Rätsel-ID: `friends-bird`
- Host: bird
- Related competence: **D.2.A.1.b; D.1.A.1.b** — Reime erkennen
- Difficulty: 25 verschiedene Reimpaare ohne vertauschte Doppelungen; eingeführte Buchstaben
- Waldpost-Stufe: Stufe 1.1 (Laute und Silben); Regel: Reime hören: 1.1; Verteilung: 1.1 × 25
- Pool: 25 Aufgaben; eine Runde enthält fünf.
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
| `friends-bird/rhyme-0` | Tisch – Fisch — Tisch | "Fisch" | 1.1 |
| `friends-bird/rhyme-1` | Bein – Stein — Bein | "Stein" | 1.1 |
| `friends-bird/rhyme-2` | Kuh – Schuh — Kuh | "Schuh" | 1.1 |
| `friends-bird/rhyme-3` | Hase – Nase — Hase | "Nase" | 1.1 |
| `friends-bird/rhyme-4` | Rose – Dose — Rose | "Dose" | 1.1 |
| `friends-bird/rhyme-5` | Buch – Tuch — Buch | "Tuch" | 1.1 |
| `friends-bird/rhyme-6` | Hose – Rose — Hose | "Rose" | 1.1 |
| `friends-bird/rhyme-7` | Turm – Wurm — Turm | "Wurm" | 1.1 |
| `friends-bird/rhyme-8` | Topf – Kopf — Topf | "Kopf" | 1.1 |
| `friends-bird/rhyme-9` | Hand – Sand — Hand | "Sand" | 1.1 |
| `friends-bird/rhyme-10` | Schal – Wal — Schal | "Wal" | 1.1 |
| `friends-bird/rhyme-11` | Seil – Pfeil — Seil | "Pfeil" | 1.1 |
| `friends-bird/rhyme-12` | Tasse – Kasse — Tasse | "Kasse" | 1.1 |
| `friends-bird/rhyme-13` | Bank – Schrank — Bank | "Schrank" | 1.1 |
| `friends-bird/rhyme-14` | Stern – Kern — Stern | "Kern" | 1.1 |
| `friends-bird/rhyme-15` | Maus – Haus — Maus | "Haus" | 1.1 |
| `friends-bird/rhyme-16` | Nuss – Bus — Nuss | "Bus" | 1.1 |
| `friends-bird/rhyme-17` | Boot – Brot — Boot | "Brot" | 1.1 |
| `friends-bird/rhyme-18` | Biene – Schiene — Biene | "Schiene" | 1.1 |
| `friends-bird/rhyme-19` | Schnecke – Decke — Schnecke | "Decke" | 1.1 |
| `friends-bird/rhyme-20` | Sonne – Tonne — Sonne | "Tonne" | 1.1 |
| `friends-bird/rhyme-21` | Kanne – Tanne — Kanne | "Tanne" | 1.1 |
| `friends-bird/rhyme-22` | Mund – Hund — Mund | "Hund" | 1.1 |
| `friends-bird/rhyme-23` | Dach – Bach — Dach | "Bach" | 1.1 |
| `friends-bird/rhyme-24` | Ziege – Fliege — Ziege | "Fliege" | 1.1 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "friends-bird/rhyme-0",
    "label": "Tisch – Fisch",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Tisch",
      "picture": "vocab-table",
      "answer": "Fisch",
      "choices": [
        "Fisch",
        "Hut",
        "Tasse"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-1",
    "label": "Bein – Stein",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Bein",
      "picture": "vocab-leg",
      "answer": "Stein",
      "choices": [
        "Stein",
        "Boot",
        "Ball"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-2",
    "label": "Kuh – Schuh",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Kuh",
      "picture": "cow",
      "answer": "Schuh",
      "choices": [
        "Schuh",
        "Ball",
        "Kopf"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-3",
    "label": "Hase – Nase",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Hase",
      "picture": "hare",
      "answer": "Nase",
      "choices": [
        "Nase",
        "Baum",
        "Hund"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-4",
    "label": "Rose – Dose",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Rose",
      "picture": "rose",
      "answer": "Dose",
      "choices": [
        "Dose",
        "Hut",
        "Nase"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-5",
    "label": "Buch – Tuch",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Buch",
      "picture": "book",
      "answer": "Tuch",
      "choices": [
        "Tuch",
        "Ball",
        "Bus"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-6",
    "label": "Hose – Rose",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Hose",
      "picture": "trousers",
      "answer": "Rose",
      "choices": [
        "Rose",
        "Hut",
        "Hand"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-7",
    "label": "Turm – Wurm",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Turm",
      "picture": "vocab-tower",
      "answer": "Wurm",
      "choices": [
        "Wurm",
        "Boot",
        "Tuch"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-8",
    "label": "Topf – Kopf",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Topf",
      "picture": "vocab-pot",
      "answer": "Kopf",
      "choices": [
        "Kopf",
        "Baum",
        "Tonne"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-9",
    "label": "Hand – Sand",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Hand",
      "picture": "vocab-hand",
      "answer": "Sand",
      "choices": [
        "Sand",
        "Kuh",
        "Haus"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-10",
    "label": "Schal – Wal",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Schal",
      "picture": "vocab-scarf",
      "answer": "Wal",
      "choices": [
        "Wal",
        "Hut",
        "Schuh"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-11",
    "label": "Seil – Pfeil",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Seil",
      "picture": "vocab-rope",
      "answer": "Pfeil",
      "choices": [
        "Pfeil",
        "Rose",
        "Stein"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-12",
    "label": "Tasse – Kasse",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Tasse",
      "picture": "vocab-cup",
      "answer": "Kasse",
      "choices": [
        "Kasse",
        "Schuh",
        "Tanne"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-13",
    "label": "Bank – Schrank",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Bank",
      "picture": "vocab-bench",
      "answer": "Schrank",
      "choices": [
        "Schrank",
        "Fisch",
        "Ball"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-14",
    "label": "Stern – Kern",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Stern",
      "picture": "star",
      "answer": "Kern",
      "choices": [
        "Kern",
        "Hut",
        "Stein"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-15",
    "label": "Maus – Haus",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Maus",
      "picture": "mouse",
      "answer": "Haus",
      "choices": [
        "Haus",
        "Hut",
        "Mund"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-16",
    "label": "Nuss – Bus",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Nuss",
      "picture": "walnut",
      "answer": "Bus",
      "choices": [
        "Bus",
        "Baum",
        "Nase"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-17",
    "label": "Boot – Brot",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Boot",
      "picture": "boat",
      "answer": "Brot",
      "choices": [
        "Brot",
        "Maus",
        "Bach"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-18",
    "label": "Biene – Schiene",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Biene",
      "picture": "bee",
      "answer": "Schiene",
      "choices": [
        "Schiene",
        "Rose",
        "Bein"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-19",
    "label": "Schnecke – Decke",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Schnecke",
      "picture": "snail",
      "answer": "Decke",
      "choices": [
        "Decke",
        "Ball",
        "Schrank"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-20",
    "label": "Sonne – Tonne",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Sonne",
      "picture": "sun",
      "answer": "Tonne",
      "choices": [
        "Tonne",
        "Kuh",
        "Sand"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-21",
    "label": "Kanne – Tanne",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Kanne",
      "picture": "rhyme-jug",
      "answer": "Tanne",
      "choices": [
        "Tanne",
        "Hut",
        "Kasse"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-22",
    "label": "Mund – Hund",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Mund",
      "picture": "rhyme-mouth",
      "answer": "Hund",
      "choices": [
        "Hund",
        "Stern",
        "Maus"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-23",
    "label": "Dach – Bach",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Dach",
      "picture": "rhyme-roof",
      "answer": "Bach",
      "choices": [
        "Bach",
        "Schuh",
        "Dose"
      ]
    }
  },
  {
    "id": "friends-bird/rhyme-24",
    "label": "Ziege – Fliege",
    "question": {
      "kind": "rhyme",
      "prompt": "Welches Wort reimt sich?",
      "text": "Ziege",
      "picture": "rhyme-goat",
      "answer": "Fliege",
      "choices": [
        "Fliege",
        "Nase",
        "Biene"
      ]
    }
  }
]
```
