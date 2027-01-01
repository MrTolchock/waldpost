# Lesen und verstehen

[Alle Rätsel](../PUZZLE-CATALOGUE.md) · [Shared blueprint](../PUZZLE-BLUEPRINT.md)

- Stabile Rätsel-ID: `friends-badger`
- Host: badger
- Related competence: **D.2.A.1.b; D.2.B.1.b** — Lesen und verstehen
- Difficulty: Ein bis drei kurze Sätze lesen und danach handeln: drei bis fünf Dinge aus dem Wald, sechs Plätze
- Waldpost-Stufe: Stufe 1.2–2.2 (Lesen und Laute); Regel: Lesen und danach handeln: ein Ding an einen Platz: 1.2; zwei Dinge: 1.3; drei Dinge, oder Dinge, die schon irgendwo liegen: 1.4; eines selbst herausfinden (umschrieben oder mit Bedingung): 2.1; zwei: 2.2; Verteilung: 1.2 × 8, 1.3 × 15, 1.4 × 14, 2.1 × 15, 2.2 × 11
- Pool: 63 Aufgaben; eine Runde enthält fünf.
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
| `friends-badger/leg-gelb-korb` | Leg das gelbe Blatt in den Korb. — Leg das gelbe Blatt in den Korb. | {"3":"Korb"} | 1.2 |
| `friends-badger/leg-karotte-stumpf` | Leg die Karotte auf den Baumstumpf. — Leg die Karotte auf den Baumstumpf. | {"2":"Baumstumpf"} | 1.2 |
| `friends-badger/leg-ball-unter` | Leg den Ball unter die Bank. — Leg den Ball unter die Bank. | {"0":"unter der Bank"} | 1.2 |
| `friends-badger/leg-klein-auf` | Leg den kleinen Stein auf die Bank. — Leg den kleinen Stein auf die Bank. | {"3":"auf der Bank"} | 1.2 |
| `friends-badger/leg-haus-neben` | Leg das Schneckenhaus neben den Korb. — Leg das Schneckenhaus neben den Korb. | {"0":"neben dem Korb"} | 1.2 |
| `friends-badger/leg-ast-neben` | Der Ast kommt neben den Baumstumpf. — Der Ast kommt neben den Baumstumpf. | {"1":"neben dem Baumstumpf"} | 1.2 |
| `friends-badger/leg-aepfel-korb` | Leg die beiden Äpfel in den Korb. — Leg die beiden Äpfel in den Korb. | {"0":"Korb","3":"Korb"} | 1.2 |
| `friends-badger/leg-blume-auf` | Das Gänseblümchen kommt auf die Bank. — Das Gänseblümchen kommt auf die Bank. | {"2":"auf der Bank"} | 1.2 |
| `friends-badger/leg-feder-pilz` | Leg die Feder unter die Bank und den Pilz auf die Bank. — Leg die Feder unter die Bank und den Pilz auf die Bank. | {"0":"auf der Bank","2":"unter der Bank"} | 1.3 |
| `friends-badger/leg-steine` | Der kleine Stein kommt neben den Baumstumpf, der grosse Stein kommt in den Korb. — Der kleine Stein kommt neben den Baumstumpf, der grosse Stein kommt in den Korb. | {"0":"Korb","2":"neben dem Baumstumpf"} | 1.3 |
| `friends-badger/leg-glocke-zapfen` | Leg die Glocke in den Korb und den Zapfen auf den Baumstumpf. — Leg die Glocke in den Korb und den Zapfen auf den Baumstumpf. | {"0":"Baumstumpf","2":"Korb"} | 1.3 |
| `friends-badger/leg-rot-braun` | Das rote Blatt kommt auf die Bank, das braune Blatt kommt unter die Bank. — Das rote Blatt kommt auf die Bank, das braune Blatt kommt unter die Bank. | {"1":"unter der Bank","3":"auf der Bank"} | 1.3 |
| `friends-badger/leg-karotte-ast` | Die Karotte kommt neben den Korb. Der Ast kommt unter die Bank. — Die Karotte kommt neben den Korb. Der Ast kommt unter die Bank. | {"0":"unter der Bank","3":"neben dem Korb"} | 1.3 |
| `friends-badger/leg-ball-tasse` | Leg den Ball in den Korb und die Tasse auf den Baumstumpf. — Leg den Ball in den Korb und die Tasse auf den Baumstumpf. | {"0":"Baumstumpf","2":"Korb"} | 1.3 |
| `friends-badger/leg-haus-blume` | Das Schneckenhaus kommt auf die Bank und das Gänseblümchen neben den Baumstumpf. — Das Schneckenhaus kommt auf die Bank und das Gänseblümchen neben den Baumstumpf. | {"0":"neben dem Baumstumpf","2":"auf der Bank"} | 1.3 |
| `friends-badger/leg-zwei-karotten` | Leg zwei Karotten in den Korb und den Schlüssel unter die Bank. — Leg zwei Karotten in den Korb und den Schlüssel unter die Bank. | {"0":"Korb","1":"unter der Bank","2":"Korb"} | 1.3 |
| `friends-badger/leg-unter-glocke` | Unter die Bank kommt die Glocke. Auf die Bank kommt die Feder. — Unter die Bank kommt die Glocke. Auf die Bank kommt die Feder. | {"0":"auf der Bank","1":"unter der Bank"} | 1.3 |
| `friends-badger/leg-korb-pilz` | In den Korb kommt der Pilz, auf den Baumstumpf kommt der Schlüssel. — In den Korb kommt der Pilz, auf den Baumstumpf kommt der Schlüssel. | {"0":"Baumstumpf","2":"Korb"} | 1.3 |
| `friends-badger/leg-beide-unter` | Der Zapfen und die Tasse kommen beide unter die Bank. — Der Zapfen und die Tasse kommen beide unter die Bank. | {"1":"unter der Bank","3":"unter der Bank"} | 1.3 |
| `friends-badger/leg-stein-blatt` | Leg den Stein neben den Korb und das Blatt in den Korb. — Leg den Stein neben den Korb und das Blatt in den Korb. | {"1":"Korb","3":"neben dem Korb"} | 1.3 |
| `friends-badger/leg-ast-banane` | Leg den Ast auf die Bank und die Banane neben den Baumstumpf. — Leg den Ast auf die Bank und die Banane neben den Baumstumpf. | {"0":"neben dem Baumstumpf","2":"auf der Bank"} | 1.3 |
| `friends-badger/leg-blume-haus` | Auf den Baumstumpf kommt das Gänseblümchen, neben den Baumstumpf kommt das Schneckenhaus. — Auf den Baumstumpf kommt das Gänseblümchen, neben den Baumstumpf kommt das Schneckenhaus. | {"0":"neben dem Baumstumpf","3":"Baumstumpf"} | 1.3 |
| `friends-badger/leg-grosse-steine` | Die grossen Steine kommen unter die Bank, der kleine Stein kommt auf die Bank. — Die grossen Steine kommen unter die Bank, der kleine Stein kommt auf die Bank. | {"0":"unter der Bank","1":"auf der Bank","3":"unter der Bank"} | 1.3 |
| `friends-badger/leg-aus-dem-korb` | Nimm die Tasse aus dem Korb und leg sie neben den Korb. Der Zapfen kommt unter die Bank. — Nimm die Tasse aus dem Korb und leg sie neben den Korb. Der Zapfen kommt unter die Bank. | {"0":"neben dem Korb","2":"unter der Bank"} | 1.4 |
| `friends-badger/leg-alle-blaetter` | Alle Blätter kommen in den Korb, nur das rote nicht. Es kommt auf den Baumstumpf. — Alle Blätter kommen in den Korb, nur das rote nicht. Es kommt auf den Baumstumpf. | {"0":"Korb","2":"Baumstumpf","3":"Korb"} | 1.4 |
| `friends-badger/leg-tauschen-zapfen` | Der Zapfen und der Pilz tauschen ihre Plätze. — Der Zapfen und der Pilz tauschen ihre Plätze. | {"0":"unter der Bank","1":"Baumstumpf"} | 1.4 |
| `friends-badger/leg-tauschen-feder` | Die Glocke und die Feder tauschen ihre Plätze. — Die Glocke und die Feder tauschen ihre Plätze. | {"0":"unter der Bank","1":"Korb"} | 1.4 |
| `friends-badger/leg-muede` | Der Dachs ist müde und will auf die Bank. Leg den Apfel in den Korb und alles andere unter die Bank. — Der Dachs ist müde und will auf die Bank. Leg den Apfel in den Korb und alles andere unter die Bank. | {"0":"Korb","1":"unter der Bank","2":"unter der Bank"} | 1.4 |
| `friends-badger/leg-feder-vom-stumpf` | Nimm die Feder vom Baumstumpf und leg sie in den Korb. Leg den Stein auf den Baumstumpf. — Nimm die Feder vom Baumstumpf und leg sie in den Korb. Leg den Stein auf den Baumstumpf. | {"0":"Korb","2":"Baumstumpf"} | 1.4 |
| `friends-badger/leg-nur-aepfel` | Im Korb bleiben nur die Äpfel. Alles andere kommt auf die Bank. — Im Korb bleiben nur die Äpfel. Alles andere kommt auf die Bank. | {"1":"auf der Bank","3":"auf der Bank"} | 1.4 |
| `friends-badger/leg-drei-in-korb` | Leg den Schlüssel, die Banane und die Karotte in den Korb. Die Feder kommt auf die Bank. — Leg den Schlüssel, die Banane und die Karotte in den Korb. Die Feder kommt auf die Bank. | {"0":"Korb","1":"Korb","2":"auf der Bank","3":"Korb"} | 1.4 |
| `friends-badger/leg-stumpf-und-bank` | Räum den Baumstumpf und die Bank leer. Alles, was dort liegt, kommt in den Korb. — Räum den Baumstumpf und die Bank leer. Alles, was dort liegt, kommt in den Korb. | {"0":"Korb","1":"Korb","2":"Korb"} | 1.4 |
| `friends-badger/leg-oben-unten` | Was unter der Bank liegt, kommt auf die Bank. Was auf der Bank liegt, kommt unter die Bank. — Was unter der Bank liegt, kommt auf die Bank. Was auf der Bank liegt, kommt unter die Bank. | {"0":"auf der Bank","1":"unter der Bank","2":"auf der Bank"} | 1.4 |
| `friends-badger/leg-baelle-verteilen` | Nimm zwei Bälle aus dem Korb. Leg einen auf den Baumstumpf und einen unter die Bank. — Nimm zwei Bälle aus dem Korb. Leg einen auf den Baumstumpf und einen unter die Bank. | {"0":"Baumstumpf","1":"unter der Bank"} | 1.4 |
| `friends-badger/leg-nur-die-blume` | Das Gänseblümchen bleibt liegen. Alles andere kommt auf die Bank. — Das Gänseblümchen bleibt liegen. Alles andere kommt auf die Bank. | {"0":"auf der Bank","2":"auf der Bank","3":"auf der Bank"} | 1.4 |
| `friends-badger/leg-pilz-zapfen` | Der Pilz kommt von der Bank in den Korb. Der Zapfen kommt vom Baumstumpf auf die Bank. — Der Pilz kommt von der Bank in den Korb. Der Zapfen kommt vom Baumstumpf auf die Bank. | {"0":"Korb","1":"auf der Bank"} | 1.4 |
| `friends-badger/leg-gehoert` | Das Schneckenhaus gehört in den Korb. Auf dem Baumstumpf soll der Schlüssel liegen. — Das Schneckenhaus gehört in den Korb. Auf dem Baumstumpf soll der Schlüssel liegen. | {"0":"Korb","1":"Baumstumpf"} | 1.4 |
| `friends-badger/leg-vogel` | Auf der Bank liegt etwas, das ein Vogel verloren hat. Leg es in den Korb. — Auf der Bank liegt etwas, das ein Vogel verloren hat. Leg es in den Korb. | {"1":"Korb"} | 2.1 |
| `friends-badger/leg-pilz-auf-stumpf` | Liegt ein Pilz auf dem Baumstumpf? Dann leg den Ast unter die Bank. Wenn nicht, leg den Ast in den Korb. — Liegt ein Pilz auf dem Baumstumpf? Dann leg den Ast unter die Bank. Wenn nicht, leg den Ast in den Korb. | {"1":"Korb"} | 2.1 |
| `friends-badger/leg-schnecke` | Hier wohnte einmal ein kleines Tier. Leg sein Haus neben den Baumstumpf. — Hier wohnte einmal ein kleines Tier. Leg sein Haus neben den Baumstumpf. | {"2":"neben dem Baumstumpf"} | 2.1 |
| `friends-badger/leg-fruechte` | Der Dachs hat Hunger. Leg ihm alle Früchte auf die Bank. — Der Dachs hat Hunger. Leg ihm alle Früchte auf die Bank. | {"1":"auf der Bank","3":"auf der Bank"} | 2.1 |
| `friends-badger/leg-korb-leer` | Ist der Korb leer? Dann leg den Zapfen hinein. Wenn nicht, leg den Zapfen auf die Bank. — Ist der Korb leer? Dann leg den Zapfen hinein. Wenn nicht, leg den Zapfen auf die Bank. | {"2":"auf der Bank"} | 2.1 |
| `friends-badger/leg-etwas-unter` | Liegt etwas unter der Bank? Dann leg das Blatt in den Korb. Wenn nicht, leg es auf den Baumstumpf. — Liegt etwas unter der Bank? Dann leg das Blatt in den Korb. Wenn nicht, leg es auf den Baumstumpf. | {"1":"Korb"} | 2.1 |
| `friends-badger/leg-mehr-aepfel` | Schau auf die Bank und in den Korb. Leg den Pilz dorthin, wo mehr Äpfel liegen. — Schau auf die Bank und in den Korb. Leg den Pilz dorthin, wo mehr Äpfel liegen. | {"2":"Korb"} | 2.1 |
| `friends-badger/leg-herbst` | Es ist flach und fällt im Herbst vom Baum. Leg es neben den Korb. — Es ist flach und fällt im Herbst vom Baum. Leg es neben den Korb. | {"2":"neben dem Korb"} | 2.1 |
| `friends-badger/leg-schwer` | Das schwerste Ding kommt unter die Bank. — Das schwerste Ding kommt unter die Bank. | {"2":"unter der Bank"} | 2.1 |
| `friends-badger/leg-blume-falsch` | Unter der Bank liegt eine Blume. Leg sie auf den Baumstumpf. — Unter der Bank liegt eine Blume. Leg sie auf den Baumstumpf. | {"0":"Baumstumpf"} | 2.1 |
| `friends-badger/leg-blau` | Etwas auf der Bank ist blau. Leg es in den Korb. — Etwas auf der Bank ist blau. Leg es in den Korb. | {"1":"Korb"} | 2.1 |
| `friends-badger/leg-wo-die-feder` | Leg den Zapfen dorthin, wo schon eine Feder liegt. — Leg den Zapfen dorthin, wo schon eine Feder liegt. | {"0":"unter der Bank"} | 2.1 |
| `friends-badger/leg-alles-rote` | Alles, was rot ist, kommt in den Korb. — Alles, was rot ist, kommt in den Korb. | {"1":"Korb","3":"Korb","4":"Korb"} | 2.1 |
| `friends-badger/leg-zur-feder` | Das Schneckenhaus kommt zur Feder auf die Bank. Der Zapfen kommt dorthin, wo das Schneckenhaus war. — Das Schneckenhaus kommt zur Feder auf die Bank. Der Zapfen kommt dorthin, wo das Schneckenhaus war. | {"0":"Baumstumpf","1":"auf der Bank"} | 2.1 |
| `friends-badger/leg-zu-den-anderen` | Ein Zapfen ist nicht bei den anderen. Leg ihn zu ihnen. — Ein Zapfen ist nicht bei den anderen. Leg ihn zu ihnen. | {"3":"Korb"} | 2.1 |
| `friends-badger/leg-tuer` | Unter die Bank kommt, was eine Tür öffnet. Auf den Baumstumpf kommt, was man essen kann und rot ist. — Unter die Bank kommt, was eine Tür öffnet. Auf den Baumstumpf kommt, was man essen kann und rot ist. | {"1":"unter der Bank","3":"Baumstumpf"} | 2.2 |
| `friends-badger/leg-etwas-rotes` | Liegt etwas Rotes auf der Bank? Dann leg es in den Korb. Wenn nicht, leg den Ast auf die Bank. — Liegt etwas Rotes auf der Bank? Dann leg es in den Korb. Wenn nicht, leg den Ast auf die Bank. | {"1":"Korb"} | 2.2 |
| `friends-badger/leg-zu-viel` | Auf der Bank bleibt nur, was ein Vogel verloren hat. Alles andere kommt in den Korb. — Auf der Bank bleibt nur, was ein Vogel verloren hat. Alles andere kommt in den Korb. | {"0":"Korb","2":"Korb"} | 2.2 |
| `friends-badger/leg-fruechte-blaetter` | Die Früchte kommen in den Korb, die Blätter kommen unter die Bank. Der Rest bleibt liegen. — Die Früchte kommen in den Korb, die Blätter kommen unter die Bank. Der Rest bleibt liegen. | {"0":"Korb","1":"unter der Bank","3":"Korb","4":"unter der Bank"} | 2.2 |
| `friends-badger/leg-schlafen` | Der Dachs will auf der Bank schlafen. Alles Rote kommt in den Korb, der Rest kommt unter die Bank. — Der Dachs will auf der Bank schlafen. Alles Rote kommt in den Korb, der Rest kommt unter die Bank. | {"0":"Korb","1":"unter der Bank","2":"Korb"} | 2.2 |
| `friends-badger/leg-zwei-gleiche` | Im Korb sind zwei gleiche Dinge. Leg eines davon auf den Baumstumpf und das andere unter die Bank. — Im Korb sind zwei gleiche Dinge. Leg eines davon auf den Baumstumpf und das andere unter die Bank. | {"0":"Baumstumpf","2":"unter der Bank"} | 2.2 |
| `friends-badger/leg-blueht` | Auf die Bank kommt, was blüht. In den Korb kommt, woraus man trinkt. — Auf die Bank kommt, was blüht. In den Korb kommt, woraus man trinkt. | {"0":"Korb","2":"auf der Bank"} | 2.2 |
| `friends-badger/leg-aepfel-zaehlen` | Sind im Korb mehr als zwei Äpfel? Dann leg den Pilz auf den Baumstumpf. Wenn nicht, leg ihn unter die Bank. — Sind im Korb mehr als zwei Äpfel? Dann leg den Pilz auf den Baumstumpf. Wenn nicht, leg ihn unter die Bank. | {"1":"unter der Bank"} | 2.2 |
| `friends-badger/leg-nur-blaetter` | Auf der Bank dürfen nur Blätter liegen. Was nicht dorthin gehört, kommt auf den Baumstumpf. — Auf der Bank dürfen nur Blätter liegen. Was nicht dorthin gehört, kommt auf den Baumstumpf. | {"1":"Baumstumpf"} | 2.2 |
| `friends-badger/leg-jetzt` | Was auf dem Baumstumpf liegt, kommt in den Korb. Was unter der Bank liegt, kommt auf den Baumstumpf. — Was auf dem Baumstumpf liegt, kommt in den Korb. Was unter der Bank liegt, kommt auf den Baumstumpf. | {"0":"Korb","1":"Baumstumpf"} | 2.2 |
| `friends-badger/leg-leicht-schwer` | Das leichteste Ding kommt auf den Baumstumpf, das schwerste kommt unter die Bank. — Das leichteste Ding kommt auf den Baumstumpf, das schwerste kommt unter die Bank. | {"1":"unter der Bank","3":"Baumstumpf"} | 2.2 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "friends-badger/leg-gelb-korb",
    "label": "Leg das gelbe Blatt in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg das gelbe Blatt in den Korb.",
      "parts": [
        [
          "Leg das gelbe Blatt in den Korb.",
          [
            3
          ]
        ]
      ],
      "things": [
        [
          "Feder"
        ],
        [
          "Blatt rot"
        ],
        [
          "Pilz"
        ],
        [
          "Blatt gelb"
        ]
      ],
      "answer": {
        "3": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-karotte-stumpf",
    "label": "Leg die Karotte auf den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg die Karotte auf den Baumstumpf.",
      "parts": [
        [
          "Leg die Karotte auf den Baumstumpf.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Tasse"
        ],
        [
          "Glocke"
        ],
        [
          "Karotte"
        ],
        [
          "Zapfen"
        ]
      ],
      "answer": {
        "2": "Baumstumpf"
      }
    }
  },
  {
    "id": "friends-badger/leg-ball-unter",
    "label": "Leg den Ball unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg den Ball unter die Bank.",
      "parts": [
        [
          "Leg den Ball unter die Bank.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Ball"
        ],
        [
          "Apfel"
        ],
        [
          "Schlüssel"
        ],
        [
          "Feder"
        ]
      ],
      "answer": {
        "0": "unter der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-klein-auf",
    "label": "Leg den kleinen Stein auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg den kleinen Stein auf die Bank.",
      "parts": [
        [
          "Leg den kleinen Stein auf die Bank.",
          [
            3
          ]
        ]
      ],
      "things": [
        [
          "Stein gross"
        ],
        [
          "Pilz"
        ],
        [
          "Ast"
        ],
        [
          "Stein klein"
        ]
      ],
      "answer": {
        "3": "auf der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-haus-neben",
    "label": "Leg das Schneckenhaus neben den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg das Schneckenhaus neben den Korb.",
      "parts": [
        [
          "Leg das Schneckenhaus neben den Korb.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Schneckenhaus"
        ],
        [
          "Blatt braun"
        ],
        [
          "Tasse"
        ],
        [
          "Feder"
        ]
      ],
      "answer": {
        "0": "neben dem Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-ast-neben",
    "label": "Der Ast kommt neben den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Der Ast kommt neben den Baumstumpf.",
      "parts": [
        [
          "Der Ast kommt neben den Baumstumpf.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Zapfen"
        ],
        [
          "Ast"
        ],
        [
          "Banane"
        ],
        [
          "Stein"
        ]
      ],
      "answer": {
        "1": "neben dem Baumstumpf"
      }
    }
  },
  {
    "id": "friends-badger/leg-aepfel-korb",
    "label": "Leg die beiden Äpfel in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg die beiden Äpfel in den Korb.",
      "parts": [
        [
          "Leg die beiden Äpfel in den Korb.",
          [
            0,
            3
          ]
        ]
      ],
      "things": [
        [
          "Apfel"
        ],
        [
          "Ball"
        ],
        [
          "Glocke"
        ],
        [
          "Apfel"
        ]
      ],
      "answer": {
        "0": "Korb",
        "3": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-blume-auf",
    "label": "Das Gänseblümchen kommt auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Das Gänseblümchen kommt auf die Bank.",
      "parts": [
        [
          "Das Gänseblümchen kommt auf die Bank.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Feder"
        ],
        [
          "Schlüssel"
        ],
        [
          "Gänseblümchen"
        ],
        [
          "Blatt rot"
        ]
      ],
      "answer": {
        "2": "auf der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-feder-pilz",
    "label": "Leg die Feder unter die Bank und den Pilz auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg die Feder unter die Bank und den Pilz auf die Bank.",
      "parts": [
        [
          "Leg die Feder unter die Bank",
          [
            2
          ]
        ],
        [
          "und den Pilz auf die Bank.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Pilz"
        ],
        [
          "Apfel"
        ],
        [
          "Feder"
        ],
        [
          "Schneckenhaus"
        ]
      ],
      "answer": {
        "0": "auf der Bank",
        "2": "unter der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-steine",
    "label": "Der kleine Stein kommt neben den Baumstumpf, der grosse Stein kommt in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Der kleine Stein kommt neben den Baumstumpf, der grosse Stein kommt in den Korb.",
      "parts": [
        [
          "Der kleine Stein kommt neben den Baumstumpf,",
          [
            2
          ]
        ],
        [
          "der grosse Stein kommt in den Korb.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Stein gross"
        ],
        [
          "Zapfen"
        ],
        [
          "Stein klein"
        ],
        [
          "Banane"
        ]
      ],
      "answer": {
        "0": "Korb",
        "2": "neben dem Baumstumpf"
      }
    }
  },
  {
    "id": "friends-badger/leg-glocke-zapfen",
    "label": "Leg die Glocke in den Korb und den Zapfen auf den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg die Glocke in den Korb und den Zapfen auf den Baumstumpf.",
      "parts": [
        [
          "Leg die Glocke in den Korb",
          [
            2
          ]
        ],
        [
          "und den Zapfen auf den Baumstumpf.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Zapfen"
        ],
        [
          "Ast"
        ],
        [
          "Glocke"
        ],
        [
          "Erdbeere"
        ]
      ],
      "answer": {
        "0": "Baumstumpf",
        "2": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-rot-braun",
    "label": "Das rote Blatt kommt auf die Bank, das braune Blatt kommt unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Das rote Blatt kommt auf die Bank, das braune Blatt kommt unter die Bank.",
      "parts": [
        [
          "Das rote Blatt kommt auf die Bank,",
          [
            3
          ]
        ],
        [
          "das braune Blatt kommt unter die Bank.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Blatt gelb"
        ],
        [
          "Blatt braun"
        ],
        [
          "Feder"
        ],
        [
          "Blatt rot"
        ]
      ],
      "answer": {
        "1": "unter der Bank",
        "3": "auf der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-karotte-ast",
    "label": "Die Karotte kommt neben den Korb. Der Ast kommt unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Die Karotte kommt neben den Korb. Der Ast kommt unter die Bank.",
      "parts": [
        [
          "Die Karotte kommt neben den Korb.",
          [
            3
          ]
        ],
        [
          "Der Ast kommt unter die Bank.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Ast"
        ],
        [
          "Tasse"
        ],
        [
          "Pilz"
        ],
        [
          "Karotte"
        ]
      ],
      "answer": {
        "0": "unter der Bank",
        "3": "neben dem Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-ball-tasse",
    "label": "Leg den Ball in den Korb und die Tasse auf den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg den Ball in den Korb und die Tasse auf den Baumstumpf.",
      "parts": [
        [
          "Leg den Ball in den Korb",
          [
            2
          ]
        ],
        [
          "und die Tasse auf den Baumstumpf.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Tasse"
        ],
        [
          "Apfel"
        ],
        [
          "Ball"
        ],
        [
          "Schlüssel"
        ]
      ],
      "answer": {
        "0": "Baumstumpf",
        "2": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-haus-blume",
    "label": "Das Schneckenhaus kommt auf die Bank und das Gänseblümchen neben den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Das Schneckenhaus kommt auf die Bank und das Gänseblümchen neben den Baumstumpf.",
      "parts": [
        [
          "Das Schneckenhaus kommt auf die Bank",
          [
            2
          ]
        ],
        [
          "und das Gänseblümchen neben den Baumstumpf.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Gänseblümchen"
        ],
        [
          "Stein"
        ],
        [
          "Schneckenhaus"
        ],
        [
          "Feder"
        ]
      ],
      "answer": {
        "0": "neben dem Baumstumpf",
        "2": "auf der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-zwei-karotten",
    "label": "Leg zwei Karotten in den Korb und den Schlüssel unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg zwei Karotten in den Korb und den Schlüssel unter die Bank.",
      "parts": [
        [
          "Leg zwei Karotten in den Korb",
          [
            0,
            2
          ]
        ],
        [
          "und den Schlüssel unter die Bank.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Karotte"
        ],
        [
          "Schlüssel"
        ],
        [
          "Karotte"
        ],
        [
          "Tasse"
        ],
        [
          "Karotte"
        ]
      ],
      "answer": {
        "0": "Korb",
        "1": "unter der Bank",
        "2": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-unter-glocke",
    "label": "Unter die Bank kommt die Glocke. Auf die Bank kommt die Feder.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Unter die Bank kommt die Glocke. Auf die Bank kommt die Feder.",
      "parts": [
        [
          "Unter die Bank kommt die Glocke.",
          [
            1
          ]
        ],
        [
          "Auf die Bank kommt die Feder.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Feder"
        ],
        [
          "Glocke"
        ],
        [
          "Banane"
        ],
        [
          "Ast"
        ]
      ],
      "answer": {
        "0": "auf der Bank",
        "1": "unter der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-korb-pilz",
    "label": "In den Korb kommt der Pilz, auf den Baumstumpf kommt der Schlüssel.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "In den Korb kommt der Pilz, auf den Baumstumpf kommt der Schlüssel.",
      "parts": [
        [
          "In den Korb kommt der Pilz,",
          [
            2
          ]
        ],
        [
          "auf den Baumstumpf kommt der Schlüssel.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Schlüssel"
        ],
        [
          "Erdbeere"
        ],
        [
          "Pilz"
        ],
        [
          "Zapfen"
        ]
      ],
      "answer": {
        "0": "Baumstumpf",
        "2": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-beide-unter",
    "label": "Der Zapfen und die Tasse kommen beide unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Der Zapfen und die Tasse kommen beide unter die Bank.",
      "parts": [
        [
          "Der Zapfen und die Tasse",
          [
            1,
            3
          ]
        ],
        [
          "kommen beide unter die Bank.",
          []
        ]
      ],
      "things": [
        [
          "Ball"
        ],
        [
          "Zapfen"
        ],
        [
          "Schneckenhaus"
        ],
        [
          "Tasse"
        ]
      ],
      "answer": {
        "1": "unter der Bank",
        "3": "unter der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-stein-blatt",
    "label": "Leg den Stein neben den Korb und das Blatt in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg den Stein neben den Korb und das Blatt in den Korb.",
      "parts": [
        [
          "Leg den Stein neben den Korb",
          [
            3
          ]
        ],
        [
          "und das Blatt in den Korb.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Pilz"
        ],
        [
          "Blatt braun"
        ],
        [
          "Feder"
        ],
        [
          "Stein"
        ]
      ],
      "answer": {
        "1": "Korb",
        "3": "neben dem Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-ast-banane",
    "label": "Leg den Ast auf die Bank und die Banane neben den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg den Ast auf die Bank und die Banane neben den Baumstumpf.",
      "parts": [
        [
          "Leg den Ast auf die Bank",
          [
            2
          ]
        ],
        [
          "und die Banane neben den Baumstumpf.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Banane"
        ],
        [
          "Ball"
        ],
        [
          "Ast"
        ],
        [
          "Glocke"
        ]
      ],
      "answer": {
        "0": "neben dem Baumstumpf",
        "2": "auf der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-blume-haus",
    "label": "Auf den Baumstumpf kommt das Gänseblümchen, neben den Baumstumpf kommt das Schneckenhaus.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Auf den Baumstumpf kommt das Gänseblümchen, neben den Baumstumpf kommt das Schneckenhaus.",
      "parts": [
        [
          "Auf den Baumstumpf kommt das Gänseblümchen,",
          [
            3
          ]
        ],
        [
          "neben den Baumstumpf kommt das Schneckenhaus.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Schneckenhaus"
        ],
        [
          "Stein"
        ],
        [
          "Apfel"
        ],
        [
          "Gänseblümchen"
        ]
      ],
      "answer": {
        "0": "neben dem Baumstumpf",
        "3": "Baumstumpf"
      }
    }
  },
  {
    "id": "friends-badger/leg-grosse-steine",
    "label": "Die grossen Steine kommen unter die Bank, der kleine Stein kommt auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Die grossen Steine kommen unter die Bank, der kleine Stein kommt auf die Bank.",
      "parts": [
        [
          "Die grossen Steine kommen unter die Bank,",
          [
            0,
            3
          ]
        ],
        [
          "der kleine Stein kommt auf die Bank.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Stein gross"
        ],
        [
          "Stein klein"
        ],
        [
          "Zapfen"
        ],
        [
          "Stein gross"
        ]
      ],
      "answer": {
        "0": "unter der Bank",
        "1": "auf der Bank",
        "3": "unter der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-aus-dem-korb",
    "label": "Nimm die Tasse aus dem Korb und leg sie neben den Korb. Der Zapfen kommt unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Nimm die Tasse aus dem Korb und leg sie neben den Korb. Der Zapfen kommt unter die Bank.",
      "parts": [
        [
          "Nimm die Tasse aus dem Korb und leg sie neben den Korb.",
          [
            0
          ]
        ],
        [
          "Der Zapfen kommt unter die Bank.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Tasse",
          "Korb"
        ],
        [
          "Schlüssel",
          "Korb"
        ],
        [
          "Zapfen",
          "auf der Bank"
        ],
        [
          "Tasse"
        ]
      ],
      "answer": {
        "0": "neben dem Korb",
        "2": "unter der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-alle-blaetter",
    "label": "Alle Blätter kommen in den Korb, nur das rote nicht. Es kommt auf den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Alle Blätter kommen in den Korb, nur das rote nicht. Es kommt auf den Baumstumpf.",
      "parts": [
        [
          "Alle Blätter kommen in den Korb, nur das rote nicht.",
          [
            0,
            3
          ]
        ],
        [
          "Es kommt auf den Baumstumpf.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Blatt gelb"
        ],
        [
          "Feder"
        ],
        [
          "Blatt rot"
        ],
        [
          "Blatt braun"
        ]
      ],
      "answer": {
        "0": "Korb",
        "2": "Baumstumpf",
        "3": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-tauschen-zapfen",
    "label": "Der Zapfen und der Pilz tauschen ihre Plätze.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Der Zapfen und der Pilz tauschen ihre Plätze.",
      "parts": [
        [
          "Der Zapfen und der Pilz",
          [
            0,
            1
          ]
        ],
        [
          "tauschen ihre Plätze.",
          []
        ]
      ],
      "things": [
        [
          "Zapfen",
          "Baumstumpf"
        ],
        [
          "Pilz",
          "unter der Bank"
        ],
        [
          "Ball",
          "auf der Bank"
        ],
        [
          "Stein"
        ]
      ],
      "answer": {
        "0": "unter der Bank",
        "1": "Baumstumpf"
      }
    }
  },
  {
    "id": "friends-badger/leg-tauschen-feder",
    "label": "Die Glocke und die Feder tauschen ihre Plätze.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Die Glocke und die Feder tauschen ihre Plätze.",
      "parts": [
        [
          "Die Glocke und die Feder",
          [
            0,
            1
          ]
        ],
        [
          "tauschen ihre Plätze.",
          []
        ]
      ],
      "things": [
        [
          "Glocke",
          "Korb"
        ],
        [
          "Feder",
          "unter der Bank"
        ],
        [
          "Karotte",
          "auf der Bank"
        ],
        [
          "Ast"
        ]
      ],
      "answer": {
        "0": "unter der Bank",
        "1": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-muede",
    "label": "Der Dachs ist müde und will auf die Bank. Leg den Apfel in den Korb und alles andere unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Der Dachs ist müde und will auf die Bank. Leg den Apfel in den Korb und alles andere unter die Bank.",
      "parts": [
        [
          "Der Dachs ist müde und will auf die Bank.",
          []
        ],
        [
          "Leg den Apfel in den Korb",
          [
            0
          ]
        ],
        [
          "und alles andere unter die Bank.",
          [
            1,
            2
          ]
        ]
      ],
      "things": [
        [
          "Apfel",
          "auf der Bank"
        ],
        [
          "Pilz",
          "auf der Bank"
        ],
        [
          "Feder",
          "auf der Bank"
        ]
      ],
      "answer": {
        "0": "Korb",
        "1": "unter der Bank",
        "2": "unter der Bank"
      },
      "sit": true
    }
  },
  {
    "id": "friends-badger/leg-feder-vom-stumpf",
    "label": "Nimm die Feder vom Baumstumpf und leg sie in den Korb. Leg den Stein auf den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Nimm die Feder vom Baumstumpf und leg sie in den Korb. Leg den Stein auf den Baumstumpf.",
      "parts": [
        [
          "Nimm die Feder vom Baumstumpf und leg sie in den Korb.",
          [
            0
          ]
        ],
        [
          "Leg den Stein auf den Baumstumpf.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Feder",
          "Baumstumpf"
        ],
        [
          "Banane"
        ],
        [
          "Stein"
        ],
        [
          "Erdbeere"
        ]
      ],
      "answer": {
        "0": "Korb",
        "2": "Baumstumpf"
      }
    }
  },
  {
    "id": "friends-badger/leg-nur-aepfel",
    "label": "Im Korb bleiben nur die Äpfel. Alles andere kommt auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Im Korb bleiben nur die Äpfel. Alles andere kommt auf die Bank.",
      "parts": [
        [
          "Im Korb bleiben nur die Äpfel.",
          [
            0,
            2
          ]
        ],
        [
          "Alles andere kommt auf die Bank.",
          [
            1,
            3
          ]
        ]
      ],
      "things": [
        [
          "Apfel",
          "Korb"
        ],
        [
          "Zapfen",
          "Korb"
        ],
        [
          "Apfel",
          "Korb"
        ],
        [
          "Feder",
          "Korb"
        ]
      ],
      "answer": {
        "1": "auf der Bank",
        "3": "auf der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-drei-in-korb",
    "label": "Leg den Schlüssel, die Banane und die Karotte in den Korb. Die Feder kommt auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg den Schlüssel, die Banane und die Karotte in den Korb. Die Feder kommt auf die Bank.",
      "parts": [
        [
          "Leg den Schlüssel, die Banane und die Karotte in den Korb.",
          [
            1,
            0,
            3
          ]
        ],
        [
          "Die Feder kommt auf die Bank.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Banane"
        ],
        [
          "Schlüssel"
        ],
        [
          "Feder"
        ],
        [
          "Karotte"
        ],
        [
          "Ast"
        ]
      ],
      "answer": {
        "0": "Korb",
        "1": "Korb",
        "2": "auf der Bank",
        "3": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-stumpf-und-bank",
    "label": "Räum den Baumstumpf und die Bank leer. Alles, was dort liegt, kommt in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Räum den Baumstumpf und die Bank leer. Alles, was dort liegt, kommt in den Korb.",
      "parts": [
        [
          "Räum den Baumstumpf und die Bank leer.",
          []
        ],
        [
          "Alles, was dort liegt, kommt in den Korb.",
          [
            0,
            1,
            2
          ]
        ]
      ],
      "things": [
        [
          "Pilz",
          "Baumstumpf"
        ],
        [
          "Tasse",
          "auf der Bank"
        ],
        [
          "Ball",
          "auf der Bank"
        ],
        [
          "Stein"
        ]
      ],
      "answer": {
        "0": "Korb",
        "1": "Korb",
        "2": "Korb"
      }
    }
  },
  {
    "id": "friends-badger/leg-oben-unten",
    "label": "Was unter der Bank liegt, kommt auf die Bank. Was auf der Bank liegt, kommt unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Was unter der Bank liegt, kommt auf die Bank. Was auf der Bank liegt, kommt unter die Bank.",
      "parts": [
        [
          "Was unter der Bank liegt, kommt auf die Bank.",
          [
            0,
            2
          ]
        ],
        [
          "Was auf der Bank liegt, kommt unter die Bank.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Ast",
          "unter der Bank"
        ],
        [
          "Feder",
          "auf der Bank"
        ],
        [
          "Schneckenhaus",
          "unter der Bank"
        ],
        [
          "Pilz"
        ]
      ],
      "answer": {
        "0": "auf der Bank",
        "1": "unter der Bank",
        "2": "auf der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-baelle-verteilen",
    "label": "Nimm zwei Bälle aus dem Korb. Leg einen auf den Baumstumpf und einen unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Nimm zwei Bälle aus dem Korb. Leg einen auf den Baumstumpf und einen unter die Bank.",
      "parts": [
        [
          "Nimm zwei Bälle aus dem Korb.",
          [
            0,
            1
          ]
        ],
        [
          "Leg einen auf den Baumstumpf und einen unter die Bank.",
          []
        ]
      ],
      "things": [
        [
          "Ball",
          "Korb"
        ],
        [
          "Ball",
          "Korb"
        ],
        [
          "Ball",
          "Korb"
        ],
        [
          "Glocke",
          "Korb"
        ]
      ],
      "answer": {
        "0": "Baumstumpf",
        "1": "unter der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-nur-die-blume",
    "label": "Das Gänseblümchen bleibt liegen. Alles andere kommt auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Das Gänseblümchen bleibt liegen. Alles andere kommt auf die Bank.",
      "parts": [
        [
          "Das Gänseblümchen bleibt liegen.",
          [
            1
          ]
        ],
        [
          "Alles andere kommt auf die Bank.",
          [
            0,
            2,
            3
          ]
        ]
      ],
      "things": [
        [
          "Tasse"
        ],
        [
          "Gänseblümchen"
        ],
        [
          "Karotte"
        ],
        [
          "Blatt gelb"
        ]
      ],
      "answer": {
        "0": "auf der Bank",
        "2": "auf der Bank",
        "3": "auf der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-pilz-zapfen",
    "label": "Der Pilz kommt von der Bank in den Korb. Der Zapfen kommt vom Baumstumpf auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Der Pilz kommt von der Bank in den Korb. Der Zapfen kommt vom Baumstumpf auf die Bank.",
      "parts": [
        [
          "Der Pilz kommt von der Bank in den Korb.",
          [
            0
          ]
        ],
        [
          "Der Zapfen kommt vom Baumstumpf auf die Bank.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Pilz",
          "auf der Bank"
        ],
        [
          "Zapfen",
          "Baumstumpf"
        ],
        [
          "Glocke"
        ],
        [
          "Feder"
        ]
      ],
      "answer": {
        "0": "Korb",
        "1": "auf der Bank"
      }
    }
  },
  {
    "id": "friends-badger/leg-gehoert",
    "label": "Das Schneckenhaus gehört in den Korb. Auf dem Baumstumpf soll der Schlüssel liegen.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Das Schneckenhaus gehört in den Korb. Auf dem Baumstumpf soll der Schlüssel liegen.",
      "parts": [
        [
          "Das Schneckenhaus gehört in den Korb.",
          [
            0
          ]
        ],
        [
          "Auf dem Baumstumpf soll der Schlüssel liegen.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Schneckenhaus",
          "Baumstumpf"
        ],
        [
          "Schlüssel"
        ],
        [
          "Blatt braun"
        ],
        [
          "Apfel"
        ]
      ],
      "answer": {
        "0": "Korb",
        "1": "Baumstumpf"
      }
    }
  },
  {
    "id": "friends-badger/leg-vogel",
    "label": "Auf der Bank liegt etwas, das ein Vogel verloren hat. Leg es in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Auf der Bank liegt etwas, das ein Vogel verloren hat. Leg es in den Korb.",
      "parts": [
        [
          "Auf der Bank liegt etwas, das ein Vogel verloren hat.",
          [
            1
          ]
        ],
        [
          "Leg es in den Korb.",
          []
        ]
      ],
      "things": [
        [
          "Schneckenhaus",
          "auf der Bank"
        ],
        [
          "Feder",
          "auf der Bank"
        ],
        [
          "Ast",
          "auf der Bank"
        ],
        [
          "Pilz"
        ]
      ],
      "answer": {
        "1": "Korb"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-pilz-auf-stumpf",
    "label": "Liegt ein Pilz auf dem Baumstumpf? Dann leg den Ast unter die Bank. Wenn nicht, leg den Ast in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Liegt ein Pilz auf dem Baumstumpf? Dann leg den Ast unter die Bank. Wenn nicht, leg den Ast in den Korb.",
      "parts": [
        [
          "Liegt ein Pilz auf dem Baumstumpf? Dann leg den Ast unter die Bank.",
          [
            0
          ]
        ],
        [
          "Wenn nicht, leg den Ast in den Korb.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Schneckenhaus",
          "Baumstumpf"
        ],
        [
          "Ast"
        ],
        [
          "Pilz",
          "auf der Bank"
        ],
        [
          "Ball"
        ]
      ],
      "answer": {
        "1": "Korb"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-schnecke",
    "label": "Hier wohnte einmal ein kleines Tier. Leg sein Haus neben den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Hier wohnte einmal ein kleines Tier. Leg sein Haus neben den Baumstumpf.",
      "parts": [
        [
          "Hier wohnte einmal ein kleines Tier.",
          [
            2
          ]
        ],
        [
          "Leg sein Haus neben den Baumstumpf.",
          []
        ]
      ],
      "things": [
        [
          "Stein"
        ],
        [
          "Glocke"
        ],
        [
          "Schneckenhaus"
        ],
        [
          "Banane"
        ]
      ],
      "answer": {
        "2": "neben dem Baumstumpf"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-fruechte",
    "label": "Der Dachs hat Hunger. Leg ihm alle Früchte auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Der Dachs hat Hunger. Leg ihm alle Früchte auf die Bank.",
      "parts": [
        [
          "Der Dachs hat Hunger.",
          []
        ],
        [
          "Leg ihm alle Früchte auf die Bank.",
          [
            1,
            3
          ]
        ]
      ],
      "things": [
        [
          "Stein"
        ],
        [
          "Apfel"
        ],
        [
          "Feder"
        ],
        [
          "Banane"
        ],
        [
          "Zapfen"
        ]
      ],
      "answer": {
        "1": "auf der Bank",
        "3": "auf der Bank"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-korb-leer",
    "label": "Ist der Korb leer? Dann leg den Zapfen hinein. Wenn nicht, leg den Zapfen auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Ist der Korb leer? Dann leg den Zapfen hinein. Wenn nicht, leg den Zapfen auf die Bank.",
      "parts": [
        [
          "Ist der Korb leer? Dann leg den Zapfen hinein.",
          [
            0
          ]
        ],
        [
          "Wenn nicht, leg den Zapfen auf die Bank.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Glocke",
          "Korb"
        ],
        [
          "Feder"
        ],
        [
          "Zapfen"
        ],
        [
          "Stein"
        ]
      ],
      "answer": {
        "2": "auf der Bank"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-etwas-unter",
    "label": "Liegt etwas unter der Bank? Dann leg das Blatt in den Korb. Wenn nicht, leg es auf den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Liegt etwas unter der Bank? Dann leg das Blatt in den Korb. Wenn nicht, leg es auf den Baumstumpf.",
      "parts": [
        [
          "Liegt etwas unter der Bank? Dann leg das Blatt in den Korb.",
          [
            0,
            1
          ]
        ],
        [
          "Wenn nicht, leg es auf den Baumstumpf.",
          []
        ]
      ],
      "things": [
        [
          "Stein",
          "unter der Bank"
        ],
        [
          "Blatt gelb"
        ],
        [
          "Schlüssel"
        ],
        [
          "Tasse",
          "auf der Bank"
        ]
      ],
      "answer": {
        "1": "Korb"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-mehr-aepfel",
    "label": "Schau auf die Bank und in den Korb. Leg den Pilz dorthin, wo mehr Äpfel liegen.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Schau auf die Bank und in den Korb. Leg den Pilz dorthin, wo mehr Äpfel liegen.",
      "parts": [
        [
          "Schau auf die Bank und in den Korb.",
          [
            0,
            1,
            3,
            4
          ]
        ],
        [
          "Leg den Pilz dorthin, wo mehr Äpfel liegen.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Apfel",
          "auf der Bank"
        ],
        [
          "Apfel",
          "Korb"
        ],
        [
          "Pilz"
        ],
        [
          "Apfel",
          "Korb"
        ],
        [
          "Apfel",
          "Korb"
        ]
      ],
      "answer": {
        "2": "Korb"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-herbst",
    "label": "Es ist flach und fällt im Herbst vom Baum. Leg es neben den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Es ist flach und fällt im Herbst vom Baum. Leg es neben den Korb.",
      "parts": [
        [
          "Es ist flach und fällt im Herbst vom Baum.",
          [
            2
          ]
        ],
        [
          "Leg es neben den Korb.",
          []
        ]
      ],
      "things": [
        [
          "Stein"
        ],
        [
          "Ball"
        ],
        [
          "Blatt gelb"
        ],
        [
          "Schneckenhaus"
        ]
      ],
      "answer": {
        "2": "neben dem Korb"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-schwer",
    "label": "Das schwerste Ding kommt unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Das schwerste Ding kommt unter die Bank.",
      "parts": [
        [
          "Das schwerste Ding kommt unter die Bank.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Feder"
        ],
        [
          "Erdbeere"
        ],
        [
          "Stein gross"
        ],
        [
          "Blatt braun"
        ]
      ],
      "answer": {
        "2": "unter der Bank"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-blume-falsch",
    "label": "Unter der Bank liegt eine Blume. Leg sie auf den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Unter der Bank liegt eine Blume. Leg sie auf den Baumstumpf.",
      "parts": [
        [
          "Unter der Bank liegt eine Blume.",
          [
            0
          ]
        ],
        [
          "Leg sie auf den Baumstumpf.",
          []
        ]
      ],
      "things": [
        [
          "Gänseblümchen",
          "unter der Bank"
        ],
        [
          "Ast",
          "unter der Bank"
        ],
        [
          "Feder"
        ],
        [
          "Karotte"
        ]
      ],
      "answer": {
        "0": "Baumstumpf"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-blau",
    "label": "Etwas auf der Bank ist blau. Leg es in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Etwas auf der Bank ist blau. Leg es in den Korb.",
      "parts": [
        [
          "Etwas auf der Bank ist blau.",
          [
            1
          ]
        ],
        [
          "Leg es in den Korb.",
          []
        ]
      ],
      "things": [
        [
          "Erdbeere",
          "auf der Bank"
        ],
        [
          "Tasse",
          "auf der Bank"
        ],
        [
          "Banane",
          "auf der Bank"
        ],
        [
          "Ast"
        ]
      ],
      "answer": {
        "1": "Korb"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-wo-die-feder",
    "label": "Leg den Zapfen dorthin, wo schon eine Feder liegt.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Leg den Zapfen dorthin, wo schon eine Feder liegt.",
      "parts": [
        [
          "Leg den Zapfen dorthin,",
          [
            0
          ]
        ],
        [
          "wo schon eine Feder liegt.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Zapfen"
        ],
        [
          "Feder",
          "unter der Bank"
        ],
        [
          "Karotte",
          "Korb"
        ],
        [
          "Stein",
          "auf der Bank"
        ]
      ],
      "answer": {
        "0": "unter der Bank"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-alles-rote",
    "label": "Alles, was rot ist, kommt in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Alles, was rot ist, kommt in den Korb.",
      "parts": [
        [
          "Alles, was rot ist, kommt in den Korb.",
          [
            1,
            3,
            4
          ]
        ]
      ],
      "things": [
        [
          "Blatt gelb"
        ],
        [
          "Apfel"
        ],
        [
          "Zapfen"
        ],
        [
          "Erdbeere"
        ],
        [
          "Blatt rot"
        ]
      ],
      "answer": {
        "1": "Korb",
        "3": "Korb",
        "4": "Korb"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-zur-feder",
    "label": "Das Schneckenhaus kommt zur Feder auf die Bank. Der Zapfen kommt dorthin, wo das Schneckenhaus war.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Das Schneckenhaus kommt zur Feder auf die Bank. Der Zapfen kommt dorthin, wo das Schneckenhaus war.",
      "parts": [
        [
          "Das Schneckenhaus kommt zur Feder auf die Bank.",
          [
            1
          ]
        ],
        [
          "Der Zapfen kommt dorthin, wo das Schneckenhaus war.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Zapfen"
        ],
        [
          "Schneckenhaus",
          "Baumstumpf"
        ],
        [
          "Feder",
          "auf der Bank"
        ],
        [
          "Glocke"
        ]
      ],
      "answer": {
        "0": "Baumstumpf",
        "1": "auf der Bank"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-zu-den-anderen",
    "label": "Ein Zapfen ist nicht bei den anderen. Leg ihn zu ihnen.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Ein Zapfen ist nicht bei den anderen. Leg ihn zu ihnen.",
      "parts": [
        [
          "Ein Zapfen ist nicht bei den anderen.",
          [
            3
          ]
        ],
        [
          "Leg ihn zu ihnen.",
          [
            0,
            2
          ]
        ]
      ],
      "things": [
        [
          "Zapfen",
          "Korb"
        ],
        [
          "Schlüssel"
        ],
        [
          "Zapfen",
          "Korb"
        ],
        [
          "Zapfen"
        ],
        [
          "Feder"
        ]
      ],
      "answer": {
        "3": "Korb"
      },
      "clues": 1
    }
  },
  {
    "id": "friends-badger/leg-tuer",
    "label": "Unter die Bank kommt, was eine Tür öffnet. Auf den Baumstumpf kommt, was man essen kann und rot ist.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Unter die Bank kommt, was eine Tür öffnet. Auf den Baumstumpf kommt, was man essen kann und rot ist.",
      "parts": [
        [
          "Unter die Bank kommt, was eine Tür öffnet.",
          [
            1
          ]
        ],
        [
          "Auf den Baumstumpf kommt, was man essen kann und rot ist.",
          [
            3
          ]
        ]
      ],
      "things": [
        [
          "Banane"
        ],
        [
          "Schlüssel"
        ],
        [
          "Blatt rot"
        ],
        [
          "Erdbeere"
        ],
        [
          "Stein"
        ]
      ],
      "answer": {
        "1": "unter der Bank",
        "3": "Baumstumpf"
      },
      "clues": 2
    }
  },
  {
    "id": "friends-badger/leg-etwas-rotes",
    "label": "Liegt etwas Rotes auf der Bank? Dann leg es in den Korb. Wenn nicht, leg den Ast auf die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Liegt etwas Rotes auf der Bank? Dann leg es in den Korb. Wenn nicht, leg den Ast auf die Bank.",
      "parts": [
        [
          "Liegt etwas Rotes auf der Bank? Dann leg es in den Korb.",
          [
            1
          ]
        ],
        [
          "Wenn nicht, leg den Ast auf die Bank.",
          []
        ]
      ],
      "things": [
        [
          "Pilz",
          "auf der Bank"
        ],
        [
          "Erdbeere",
          "auf der Bank"
        ],
        [
          "Ast"
        ],
        [
          "Feder"
        ]
      ],
      "answer": {
        "1": "Korb"
      },
      "clues": 2
    }
  },
  {
    "id": "friends-badger/leg-zu-viel",
    "label": "Auf der Bank bleibt nur, was ein Vogel verloren hat. Alles andere kommt in den Korb.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Auf der Bank bleibt nur, was ein Vogel verloren hat. Alles andere kommt in den Korb.",
      "parts": [
        [
          "Auf der Bank bleibt nur, was ein Vogel verloren hat.",
          [
            1
          ]
        ],
        [
          "Alles andere kommt in den Korb.",
          [
            0,
            2
          ]
        ]
      ],
      "things": [
        [
          "Glocke",
          "auf der Bank"
        ],
        [
          "Feder",
          "auf der Bank"
        ],
        [
          "Ast",
          "auf der Bank"
        ]
      ],
      "answer": {
        "0": "Korb",
        "2": "Korb"
      },
      "clues": 2
    }
  },
  {
    "id": "friends-badger/leg-fruechte-blaetter",
    "label": "Die Früchte kommen in den Korb, die Blätter kommen unter die Bank. Der Rest bleibt liegen.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Die Früchte kommen in den Korb, die Blätter kommen unter die Bank. Der Rest bleibt liegen.",
      "parts": [
        [
          "Die Früchte kommen in den Korb,",
          [
            0,
            3
          ]
        ],
        [
          "die Blätter kommen unter die Bank.",
          [
            1,
            4
          ]
        ],
        [
          "Der Rest bleibt liegen.",
          [
            2
          ]
        ]
      ],
      "things": [
        [
          "Apfel"
        ],
        [
          "Blatt rot"
        ],
        [
          "Stein"
        ],
        [
          "Banane"
        ],
        [
          "Blatt braun"
        ]
      ],
      "answer": {
        "0": "Korb",
        "1": "unter der Bank",
        "3": "Korb",
        "4": "unter der Bank"
      },
      "clues": 2
    }
  },
  {
    "id": "friends-badger/leg-schlafen",
    "label": "Der Dachs will auf der Bank schlafen. Alles Rote kommt in den Korb, der Rest kommt unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Der Dachs will auf der Bank schlafen. Alles Rote kommt in den Korb, der Rest kommt unter die Bank.",
      "parts": [
        [
          "Der Dachs will auf der Bank schlafen.",
          []
        ],
        [
          "Alles Rote kommt in den Korb,",
          [
            0,
            2
          ]
        ],
        [
          "der Rest kommt unter die Bank.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Erdbeere",
          "auf der Bank"
        ],
        [
          "Zapfen",
          "auf der Bank"
        ],
        [
          "Blatt rot",
          "auf der Bank"
        ]
      ],
      "answer": {
        "0": "Korb",
        "1": "unter der Bank",
        "2": "Korb"
      },
      "clues": 2,
      "sit": true
    }
  },
  {
    "id": "friends-badger/leg-zwei-gleiche",
    "label": "Im Korb sind zwei gleiche Dinge. Leg eines davon auf den Baumstumpf und das andere unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Im Korb sind zwei gleiche Dinge. Leg eines davon auf den Baumstumpf und das andere unter die Bank.",
      "parts": [
        [
          "Im Korb sind zwei gleiche Dinge.",
          [
            0,
            2
          ]
        ],
        [
          "Leg eines davon auf den Baumstumpf und das andere unter die Bank.",
          []
        ]
      ],
      "things": [
        [
          "Ball",
          "Korb"
        ],
        [
          "Karotte",
          "Korb"
        ],
        [
          "Ball",
          "Korb"
        ],
        [
          "Pilz"
        ]
      ],
      "answer": {
        "0": "Baumstumpf",
        "2": "unter der Bank"
      },
      "clues": 2
    }
  },
  {
    "id": "friends-badger/leg-blueht",
    "label": "Auf die Bank kommt, was blüht. In den Korb kommt, woraus man trinkt.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Auf die Bank kommt, was blüht. In den Korb kommt, woraus man trinkt.",
      "parts": [
        [
          "Auf die Bank kommt, was blüht.",
          [
            2
          ]
        ],
        [
          "In den Korb kommt, woraus man trinkt.",
          [
            0
          ]
        ]
      ],
      "things": [
        [
          "Tasse"
        ],
        [
          "Stein"
        ],
        [
          "Gänseblümchen"
        ],
        [
          "Feder"
        ],
        [
          "Blatt braun"
        ]
      ],
      "answer": {
        "0": "Korb",
        "2": "auf der Bank"
      },
      "clues": 2
    }
  },
  {
    "id": "friends-badger/leg-aepfel-zaehlen",
    "label": "Sind im Korb mehr als zwei Äpfel? Dann leg den Pilz auf den Baumstumpf. Wenn nicht, leg ihn unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Sind im Korb mehr als zwei Äpfel? Dann leg den Pilz auf den Baumstumpf. Wenn nicht, leg ihn unter die Bank.",
      "parts": [
        [
          "Sind im Korb mehr als zwei Äpfel?",
          [
            0,
            2
          ]
        ],
        [
          "Dann leg den Pilz auf den Baumstumpf. Wenn nicht, leg ihn unter die Bank.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Apfel",
          "Korb"
        ],
        [
          "Pilz"
        ],
        [
          "Apfel",
          "Korb"
        ],
        [
          "Ast"
        ]
      ],
      "answer": {
        "1": "unter der Bank"
      },
      "clues": 2
    }
  },
  {
    "id": "friends-badger/leg-nur-blaetter",
    "label": "Auf der Bank dürfen nur Blätter liegen. Was nicht dorthin gehört, kommt auf den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Auf der Bank dürfen nur Blätter liegen. Was nicht dorthin gehört, kommt auf den Baumstumpf.",
      "parts": [
        [
          "Auf der Bank dürfen nur Blätter liegen.",
          [
            0,
            2
          ]
        ],
        [
          "Was nicht dorthin gehört, kommt auf den Baumstumpf.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Blatt gelb",
          "auf der Bank"
        ],
        [
          "Tasse",
          "auf der Bank"
        ],
        [
          "Blatt rot",
          "auf der Bank"
        ],
        [
          "Stein"
        ]
      ],
      "answer": {
        "1": "Baumstumpf"
      },
      "clues": 2
    }
  },
  {
    "id": "friends-badger/leg-jetzt",
    "label": "Was auf dem Baumstumpf liegt, kommt in den Korb. Was unter der Bank liegt, kommt auf den Baumstumpf.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Was auf dem Baumstumpf liegt, kommt in den Korb. Was unter der Bank liegt, kommt auf den Baumstumpf.",
      "parts": [
        [
          "Was auf dem Baumstumpf liegt, kommt in den Korb.",
          [
            0
          ]
        ],
        [
          "Was unter der Bank liegt, kommt auf den Baumstumpf.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Blatt gelb",
          "Baumstumpf"
        ],
        [
          "Ball",
          "unter der Bank"
        ],
        [
          "Ast",
          "auf der Bank"
        ],
        [
          "Feder"
        ]
      ],
      "answer": {
        "0": "Korb",
        "1": "Baumstumpf"
      },
      "clues": 2
    }
  },
  {
    "id": "friends-badger/leg-leicht-schwer",
    "label": "Das leichteste Ding kommt auf den Baumstumpf, das schwerste kommt unter die Bank.",
    "question": {
      "kind": "tidy",
      "prompt": "Lies und leg alles an seinen Platz.",
      "text": "Das leichteste Ding kommt auf den Baumstumpf, das schwerste kommt unter die Bank.",
      "parts": [
        [
          "Das leichteste Ding kommt auf den Baumstumpf,",
          [
            3
          ]
        ],
        [
          "das schwerste kommt unter die Bank.",
          [
            1
          ]
        ]
      ],
      "things": [
        [
          "Zapfen"
        ],
        [
          "Stein gross"
        ],
        [
          "Apfel"
        ],
        [
          "Feder"
        ]
      ],
      "answer": {
        "1": "unter der Bank",
        "3": "Baumstumpf"
      },
      "clues": 2
    }
  }
]
```
