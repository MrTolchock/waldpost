# Schritte im Raum planen

[Alle Rätsel](../PUZZLE-CATALOGUE.md) · [Shared blueprint](../PUZZLE-BLUEPRINT.md)

- Stabile Rätsel-ID: `robot`
- Host: deer
- Related competence: **MA.2.A.1.c (Unterstützung)** — Einen Weg im Raum vorausplanen
- Difficulty: 4 × 4; Felsen erzwingen einen Umweg. Leicht: jeder Pfeil ist sofort ein Schritt. Danach: den ganzen Weg zuerst planen, dann läuft das Reh; bei Eichel-Aufgaben zuerst die Eichel holen
- Waldpost-Stufe: Stufe 1.1–1.4 (Formen, Muster und Raum); Regel: Schritt für Schritt führen: 1.1; Plan bis 5 Schritte: 1.2; 6–7 Schritte: 1.3; 8 und mehr Schritte oder zuerst eine Eichel holen: 1.4; Verteilung: 1.1 × 30, 1.2 × 8, 1.3 × 22, 1.4 × 24
- Pool: 84 Aufgaben; eine Runde enthält fünf.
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
| `robot/0-0` | Weg 1 / 1 — Führe das Reh zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/0-1` | Weg 1 / 2 — Führe das Reh zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/0-2` | Weg 1 / 3 — Führe das Reh zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/0-3` | Weg 1 / 4 — Führe das Reh zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/0-4` | Weg 1 / 5 — Führe das Reh zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/0-5` | Weg 1 / 6 — Führe das Reh zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/1-0` | Weg 2 / 1 — Führe das Reh zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/1-1` | Weg 2 / 2 — Führe das Reh zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/1-2` | Weg 2 / 3 — Führe das Reh zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/1-3` | Weg 2 / 4 — Führe das Reh zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/1-4` | Weg 2 / 5 — Führe das Reh zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/1-5` | Weg 2 / 6 — Führe das Reh zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/2-0` | Weg 3 / 1 — Führe das Reh zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/2-1` | Weg 3 / 2 — Führe das Reh zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/2-2` | Weg 3 / 3 — Führe das Reh zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.1 |
| `robot/2-3` | Weg 3 / 4 — Führe das Reh zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/2-4` | Weg 3 / 5 — Führe das Reh zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/2-5` | Weg 3 / 6 — Führe das Reh zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/3-0` | Weg 4 / 1 — Führe das Reh zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/3-1` | Weg 4 / 2 — Führe das Reh zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.1 |
| `robot/3-2` | Weg 4 / 3 — Führe das Reh zum Wald. | 4 → 7 (freie Nachbarschritte) | 1.1 |
| `robot/3-3` | Weg 4 / 4 — Führe das Reh zum Wald. | 4 → 7 (freie Nachbarschritte) | 1.1 |
| `robot/3-4` | Weg 4 / 5 — Führe das Reh zum Wald. | 4 → 7 (freie Nachbarschritte) | 1.1 |
| `robot/3-5` | Weg 4 / 6 — Führe das Reh zum Wald. | 4 → 7 (freie Nachbarschritte) | 1.1 |
| `robot/4-0` | Weg 5 / 1 — Führe das Reh zum Wald. | 14 → 2 (freie Nachbarschritte) | 1.1 |
| `robot/4-1` | Weg 5 / 2 — Führe das Reh zum Wald. | 14 → 2 (freie Nachbarschritte) | 1.1 |
| `robot/4-2` | Weg 5 / 3 — Führe das Reh zum Wald. | 14 → 2 (freie Nachbarschritte) | 1.1 |
| `robot/4-3` | Weg 5 / 4 — Führe das Reh zum Wald. | 14 → 2 (freie Nachbarschritte) | 1.1 |
| `robot/4-4` | Weg 5 / 5 — Führe das Reh zum Wald. | 4 → 11 (freie Nachbarschritte) | 1.1 |
| `robot/4-5` | Weg 5 / 6 — Führe das Reh zum Wald. | 13 → 2 (freie Nachbarschritte) | 1.1 |
| `robot/plan-0` | Weg planen 1 — Plane den Weg zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.3 |
| `robot/plan-1` | Weg planen 2 — Plane den Weg zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.3 |
| `robot/plan-2` | Weg planen 3 — Plane den Weg zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.3 |
| `robot/plan-3` | Weg planen 4 — Plane den Weg zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.4 |
| `robot/plan-4` | Weg planen 5 — Plane den Weg zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.4 |
| `robot/plan-5` | Weg planen 6 — Plane den Weg zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.3 |
| `robot/plan-6` | Weg planen 7 — Plane den Weg zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.3 |
| `robot/plan-7` | Weg planen 8 — Plane den Weg zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.3 |
| `robot/plan-8` | Weg planen 9 — Plane den Weg zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.4 |
| `robot/plan-9` | Weg planen 10 — Plane den Weg zum Wald. | 15 → 12 (freie Nachbarschritte) | 1.4 |
| `robot/plan-10` | Weg planen 11 — Plane den Weg zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.3 |
| `robot/plan-11` | Weg planen 12 — Plane den Weg zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.3 |
| `robot/plan-12` | Weg planen 13 — Plane den Weg zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.3 |
| `robot/plan-13` | Weg planen 14 — Plane den Weg zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.4 |
| `robot/plan-14` | Weg planen 15 — Plane den Weg zum Wald. | 0 → 12 (freie Nachbarschritte) | 1.4 |
| `robot/plan-15` | Weg planen 16 — Plane den Weg zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.3 |
| `robot/plan-16` | Weg planen 17 — Plane den Weg zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.3 |
| `robot/plan-17` | Weg planen 18 — Plane den Weg zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.3 |
| `robot/plan-18` | Weg planen 19 — Plane den Weg zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.4 |
| `robot/plan-19` | Weg planen 20 — Plane den Weg zum Wald. | 15 → 3 (freie Nachbarschritte) | 1.4 |
| `robot/plan-20` | Weg planen 21 — Plane den Weg zum Wald. | 4 → 7 (freie Nachbarschritte) | 1.3 |
| `robot/plan-21` | Weg planen 22 — Plane den Weg zum Wald. | 4 → 7 (freie Nachbarschritte) | 1.3 |
| `robot/plan-22` | Weg planen 23 — Plane den Weg zum Wald. | 4 → 7 (freie Nachbarschritte) | 1.3 |
| `robot/plan-23` | Weg planen 24 — Plane den Weg zum Wald. | 4 → 7 (freie Nachbarschritte) | 1.3 |
| `robot/plan-24` | Weg planen 25 — Plane den Weg zum Wald. | 14 → 2 (freie Nachbarschritte) | 1.3 |
| `robot/plan-25` | Weg planen 26 — Plane den Weg zum Wald. | 14 → 2 (freie Nachbarschritte) | 1.3 |
| `robot/plan-26` | Weg planen 27 — Plane den Weg zum Wald. | 14 → 2 (freie Nachbarschritte) | 1.3 |
| `robot/plan-27` | Weg planen 28 — Plane den Weg zum Wald. | 14 → 2 (freie Nachbarschritte) | 1.3 |
| `robot/plan-28` | Weg planen 29 — Plane den Weg zum Wald. | 4 → 11 (freie Nachbarschritte) | 1.3 |
| `robot/plan-29` | Weg planen 30 — Plane den Weg zum Wald. | 13 → 2 (freie Nachbarschritte) | 1.3 |
| `robot/kurz-0` | Kurzer Weg 1 — Plane den Weg zum Wald. | 5 → 7 (freie Nachbarschritte) | 1.2 |
| `robot/kurz-1` | Kurzer Weg 2 — Plane den Weg zum Wald. | 13 → 1 (freie Nachbarschritte) | 1.2 |
| `robot/kurz-2` | Kurzer Weg 3 — Plane den Weg zum Wald. | 3 → 15 (freie Nachbarschritte) | 1.2 |
| `robot/kurz-3` | Kurzer Weg 4 — Plane den Weg zum Wald. | 6 → 14 (freie Nachbarschritte) | 1.2 |
| `robot/kurz-4` | Kurzer Weg 5 — Plane den Weg zum Wald. | 4 → 6 (freie Nachbarschritte) | 1.2 |
| `robot/kurz-5` | Kurzer Weg 6 — Plane den Weg zum Wald. | 6 → 13 (freie Nachbarschritte) | 1.2 |
| `robot/kurz-6` | Kurzer Weg 7 — Plane den Weg zum Wald. | 12 → 14 (freie Nachbarschritte) | 1.2 |
| `robot/kurz-7` | Kurzer Weg 8 — Plane den Weg zum Wald. | 0 → 2 (freie Nachbarschritte) | 1.2 |
| `robot/eichel-0` | Eichel-Weg 1 — Hol die Eichel. Dann geh zum Wald. | 14 → 1 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-1` | Eichel-Weg 2 — Hol die Eichel. Dann geh zum Wald. | 3 → 0 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-2` | Eichel-Weg 3 — Hol die Eichel. Dann geh zum Wald. | 4 → 14 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-3` | Eichel-Weg 4 — Hol die Eichel. Dann geh zum Wald. | 14 → 4 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-4` | Eichel-Weg 5 — Hol die Eichel. Dann geh zum Wald. | 8 → 2 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-5` | Eichel-Weg 6 — Hol die Eichel. Dann geh zum Wald. | 2 → 11 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-6` | Eichel-Weg 7 — Hol die Eichel. Dann geh zum Wald. | 4 → 11 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-7` | Eichel-Weg 8 — Hol die Eichel. Dann geh zum Wald. | 1 → 15 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-8` | Eichel-Weg 9 — Hol die Eichel. Dann geh zum Wald. | 14 → 2 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-9` | Eichel-Weg 10 — Hol die Eichel. Dann geh zum Wald. | 8 → 15 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-10` | Eichel-Weg 11 — Hol die Eichel. Dann geh zum Wald. | 1 → 12 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-11` | Eichel-Weg 12 — Hol die Eichel. Dann geh zum Wald. | 0 → 3 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-12` | Eichel-Weg 13 — Hol die Eichel. Dann geh zum Wald. | 8 → 7 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-13` | Eichel-Weg 14 — Hol die Eichel. Dann geh zum Wald. | 8 → 1 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-14` | Eichel-Weg 15 — Hol die Eichel. Dann geh zum Wald. | 7 → 8 (freie Nachbarschritte) | 1.4 |
| `robot/eichel-15` | Eichel-Weg 16 — Hol die Eichel. Dann geh zum Wald. | 2 → 12 (freie Nachbarschritte) | 1.4 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "robot/0-0",
    "label": "Weg 1 / 1",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        1,
        6
      ]
    }
  },
  {
    "id": "robot/0-1",
    "label": "Weg 1 / 2",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        2,
        5
      ]
    }
  },
  {
    "id": "robot/0-2",
    "label": "Weg 1 / 3",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        1,
        5
      ]
    }
  },
  {
    "id": "robot/0-3",
    "label": "Weg 1 / 4",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        1,
        5,
        10
      ]
    }
  },
  {
    "id": "robot/0-4",
    "label": "Weg 1 / 5",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        2,
        6,
        10
      ]
    }
  },
  {
    "id": "robot/0-5",
    "label": "Weg 1 / 6",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        9,
        14
      ]
    }
  },
  {
    "id": "robot/1-0",
    "label": "Weg 2 / 1",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        10,
        13
      ]
    }
  },
  {
    "id": "robot/1-1",
    "label": "Weg 2 / 2",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        9,
        13
      ]
    }
  },
  {
    "id": "robot/1-2",
    "label": "Weg 2 / 3",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        5,
        9,
        14
      ]
    }
  },
  {
    "id": "robot/1-3",
    "label": "Weg 2 / 4",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        6,
        10,
        14
      ]
    }
  },
  {
    "id": "robot/1-4",
    "label": "Weg 2 / 5",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        4,
        9
      ]
    }
  },
  {
    "id": "robot/1-5",
    "label": "Weg 2 / 6",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        5,
        8
      ]
    }
  },
  {
    "id": "robot/2-0",
    "label": "Weg 3 / 1",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        4,
        5
      ]
    }
  },
  {
    "id": "robot/2-1",
    "label": "Weg 3 / 2",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        4,
        5,
        10
      ]
    }
  },
  {
    "id": "robot/2-2",
    "label": "Weg 3 / 3",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        8,
        9,
        10
      ]
    }
  },
  {
    "id": "robot/2-3",
    "label": "Weg 3 / 4",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        6,
        11
      ]
    }
  },
  {
    "id": "robot/2-4",
    "label": "Weg 3 / 5",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        7,
        10
      ]
    }
  },
  {
    "id": "robot/2-5",
    "label": "Weg 3 / 6",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        6,
        7
      ]
    }
  },
  {
    "id": "robot/3-0",
    "label": "Weg 4 / 1",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        5,
        6,
        11
      ]
    }
  },
  {
    "id": "robot/3-1",
    "label": "Weg 4 / 2",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        9,
        10,
        11
      ]
    }
  },
  {
    "id": "robot/3-2",
    "label": "Weg 4 / 3",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 7,
      "obstacles": [
        0,
        5,
        10
      ]
    }
  },
  {
    "id": "robot/3-3",
    "label": "Weg 4 / 4",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 7,
      "obstacles": [
        1,
        6,
        10
      ]
    }
  },
  {
    "id": "robot/3-4",
    "label": "Weg 4 / 5",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 7,
      "obstacles": [
        0,
        5,
        9
      ]
    }
  },
  {
    "id": "robot/3-5",
    "label": "Weg 4 / 6",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 7,
      "obstacles": [
        1,
        6,
        9
      ]
    }
  },
  {
    "id": "robot/4-0",
    "label": "Weg 5 / 1",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 2,
      "obstacles": [
        5,
        6,
        11
      ]
    }
  },
  {
    "id": "robot/4-1",
    "label": "Weg 5 / 2",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 2,
      "obstacles": [
        9,
        10,
        11
      ]
    }
  },
  {
    "id": "robot/4-2",
    "label": "Weg 5 / 3",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 2,
      "obstacles": [
        3,
        5,
        6
      ]
    }
  },
  {
    "id": "robot/4-3",
    "label": "Weg 5 / 4",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 2,
      "obstacles": [
        6,
        7,
        9
      ]
    }
  },
  {
    "id": "robot/4-4",
    "label": "Weg 5 / 5",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 11,
      "obstacles": [
        5,
        10
      ]
    }
  },
  {
    "id": "robot/4-5",
    "label": "Weg 5 / 6",
    "question": {
      "kind": "robot",
      "mode": "route",
      "prompt": "Führe das Reh zum Wald.",
      "size": 4,
      "start": 13,
      "goal": 2,
      "obstacles": [
        1,
        6
      ]
    }
  },
  {
    "id": "robot/plan-0",
    "label": "Weg planen 1",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        1,
        6
      ]
    }
  },
  {
    "id": "robot/plan-1",
    "label": "Weg planen 2",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        2,
        5
      ]
    }
  },
  {
    "id": "robot/plan-2",
    "label": "Weg planen 3",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        1,
        5
      ]
    }
  },
  {
    "id": "robot/plan-3",
    "label": "Weg planen 4",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        1,
        5,
        10
      ]
    }
  },
  {
    "id": "robot/plan-4",
    "label": "Weg planen 5",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        2,
        6,
        10
      ]
    }
  },
  {
    "id": "robot/plan-5",
    "label": "Weg planen 6",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        9,
        14
      ]
    }
  },
  {
    "id": "robot/plan-6",
    "label": "Weg planen 7",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        10,
        13
      ]
    }
  },
  {
    "id": "robot/plan-7",
    "label": "Weg planen 8",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        9,
        13
      ]
    }
  },
  {
    "id": "robot/plan-8",
    "label": "Weg planen 9",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        5,
        9,
        14
      ]
    }
  },
  {
    "id": "robot/plan-9",
    "label": "Weg planen 10",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 12,
      "obstacles": [
        6,
        10,
        14
      ]
    }
  },
  {
    "id": "robot/plan-10",
    "label": "Weg planen 11",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        4,
        9
      ]
    }
  },
  {
    "id": "robot/plan-11",
    "label": "Weg planen 12",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        5,
        8
      ]
    }
  },
  {
    "id": "robot/plan-12",
    "label": "Weg planen 13",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        4,
        5
      ]
    }
  },
  {
    "id": "robot/plan-13",
    "label": "Weg planen 14",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        4,
        5,
        10
      ]
    }
  },
  {
    "id": "robot/plan-14",
    "label": "Weg planen 15",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 12,
      "obstacles": [
        8,
        9,
        10
      ]
    }
  },
  {
    "id": "robot/plan-15",
    "label": "Weg planen 16",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        6,
        11
      ]
    }
  },
  {
    "id": "robot/plan-16",
    "label": "Weg planen 17",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        7,
        10
      ]
    }
  },
  {
    "id": "robot/plan-17",
    "label": "Weg planen 18",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        6,
        7
      ]
    }
  },
  {
    "id": "robot/plan-18",
    "label": "Weg planen 19",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        5,
        6,
        11
      ]
    }
  },
  {
    "id": "robot/plan-19",
    "label": "Weg planen 20",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 15,
      "goal": 3,
      "obstacles": [
        9,
        10,
        11
      ]
    }
  },
  {
    "id": "robot/plan-20",
    "label": "Weg planen 21",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 7,
      "obstacles": [
        0,
        5,
        10
      ]
    }
  },
  {
    "id": "robot/plan-21",
    "label": "Weg planen 22",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 7,
      "obstacles": [
        1,
        6,
        10
      ]
    }
  },
  {
    "id": "robot/plan-22",
    "label": "Weg planen 23",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 7,
      "obstacles": [
        0,
        5,
        9
      ]
    }
  },
  {
    "id": "robot/plan-23",
    "label": "Weg planen 24",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 7,
      "obstacles": [
        1,
        6,
        9
      ]
    }
  },
  {
    "id": "robot/plan-24",
    "label": "Weg planen 25",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 2,
      "obstacles": [
        5,
        6,
        11
      ]
    }
  },
  {
    "id": "robot/plan-25",
    "label": "Weg planen 26",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 2,
      "obstacles": [
        9,
        10,
        11
      ]
    }
  },
  {
    "id": "robot/plan-26",
    "label": "Weg planen 27",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 2,
      "obstacles": [
        3,
        5,
        6
      ]
    }
  },
  {
    "id": "robot/plan-27",
    "label": "Weg planen 28",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 2,
      "obstacles": [
        6,
        7,
        9
      ]
    }
  },
  {
    "id": "robot/plan-28",
    "label": "Weg planen 29",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 11,
      "obstacles": [
        5,
        10
      ]
    }
  },
  {
    "id": "robot/plan-29",
    "label": "Weg planen 30",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 13,
      "goal": 2,
      "obstacles": [
        1,
        6
      ]
    }
  },
  {
    "id": "robot/kurz-0",
    "label": "Kurzer Weg 1",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 5,
      "goal": 7,
      "obstacles": [
        6,
        15
      ]
    }
  },
  {
    "id": "robot/kurz-1",
    "label": "Kurzer Weg 2",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 13,
      "goal": 1,
      "obstacles": [
        9
      ]
    }
  },
  {
    "id": "robot/kurz-2",
    "label": "Kurzer Weg 3",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 3,
      "goal": 15,
      "obstacles": [
        9,
        11
      ]
    }
  },
  {
    "id": "robot/kurz-3",
    "label": "Kurzer Weg 4",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 6,
      "goal": 14,
      "obstacles": [
        5,
        10
      ]
    }
  },
  {
    "id": "robot/kurz-4",
    "label": "Kurzer Weg 5",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 6,
      "obstacles": [
        5,
        8
      ]
    }
  },
  {
    "id": "robot/kurz-5",
    "label": "Kurzer Weg 6",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 6,
      "goal": 13,
      "obstacles": [
        5,
        10
      ]
    }
  },
  {
    "id": "robot/kurz-6",
    "label": "Kurzer Weg 7",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 12,
      "goal": 14,
      "obstacles": [
        13
      ]
    }
  },
  {
    "id": "robot/kurz-7",
    "label": "Kurzer Weg 8",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Plane den Weg zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 2,
      "obstacles": [
        1
      ]
    }
  },
  {
    "id": "robot/eichel-0",
    "label": "Eichel-Weg 1",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 1,
      "obstacles": [
        4,
        6,
        15
      ],
      "collect": 3
    }
  },
  {
    "id": "robot/eichel-1",
    "label": "Eichel-Weg 2",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 3,
      "goal": 0,
      "obstacles": [
        1,
        8,
        10
      ],
      "collect": 11
    }
  },
  {
    "id": "robot/eichel-2",
    "label": "Eichel-Weg 3",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 14,
      "obstacles": [
        0,
        9,
        15
      ],
      "collect": 3
    }
  },
  {
    "id": "robot/eichel-3",
    "label": "Eichel-Weg 4",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 4,
      "obstacles": [
        2,
        5,
        12
      ],
      "collect": 7
    }
  },
  {
    "id": "robot/eichel-4",
    "label": "Eichel-Weg 5",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 8,
      "goal": 2,
      "obstacles": [
        5,
        6,
        10
      ],
      "collect": 14
    }
  },
  {
    "id": "robot/eichel-5",
    "label": "Eichel-Weg 6",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 2,
      "goal": 11,
      "obstacles": [
        3,
        4,
        6
      ],
      "collect": 15
    }
  },
  {
    "id": "robot/eichel-6",
    "label": "Eichel-Weg 7",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 4,
      "goal": 11,
      "obstacles": [
        7,
        9
      ],
      "collect": 13
    }
  },
  {
    "id": "robot/eichel-7",
    "label": "Eichel-Weg 8",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 1,
      "goal": 15,
      "obstacles": [
        6,
        8,
        10
      ],
      "collect": 0
    }
  },
  {
    "id": "robot/eichel-8",
    "label": "Eichel-Weg 9",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 14,
      "goal": 2,
      "obstacles": [
        7,
        9,
        15
      ],
      "collect": 4
    }
  },
  {
    "id": "robot/eichel-9",
    "label": "Eichel-Weg 10",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 8,
      "goal": 15,
      "obstacles": [
        2,
        4,
        12
      ],
      "collect": 7
    }
  },
  {
    "id": "robot/eichel-10",
    "label": "Eichel-Weg 11",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 1,
      "goal": 12,
      "obstacles": [
        3,
        13,
        15
      ],
      "collect": 6
    }
  },
  {
    "id": "robot/eichel-11",
    "label": "Eichel-Weg 12",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 0,
      "goal": 3,
      "obstacles": [
        4,
        11,
        13
      ],
      "collect": 9
    }
  },
  {
    "id": "robot/eichel-12",
    "label": "Eichel-Weg 13",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 8,
      "goal": 7,
      "obstacles": [
        0,
        10
      ],
      "collect": 14
    }
  },
  {
    "id": "robot/eichel-13",
    "label": "Eichel-Weg 14",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 8,
      "goal": 1,
      "obstacles": [
        0,
        6,
        13
      ],
      "collect": 14
    }
  },
  {
    "id": "robot/eichel-14",
    "label": "Eichel-Weg 15",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 7,
      "goal": 8,
      "obstacles": [
        1,
        9,
        12
      ],
      "collect": 2
    }
  },
  {
    "id": "robot/eichel-15",
    "label": "Eichel-Weg 16",
    "question": {
      "kind": "robot",
      "mode": "route",
      "plan": true,
      "prompt": "Hol die Eichel. Dann geh zum Wald.",
      "size": 4,
      "start": 2,
      "goal": 12,
      "obstacles": [
        0,
        7,
        14
      ],
      "collect": 3
    }
  }
]
```
