# Lesen und tun

[Alle Rätsel](../PUZZLE-CATALOGUE.md) · [Shared blueprint](../PUZZLE-BLUEPRINT.md)

- Stabile Rätsel-ID: `read-do`
- Host: badger
- Related competence: **D.2.B.1.b; D.2.A.1.b** — Einen Auftrag lesen und ausführen
- Difficulty: Ein oder zwei Aufträge mit Zahlwort, Ding und Behälter; erst das Häkchen prüft
- Waldpost-Stufe: Stufe 1.2–1.4 (Lesen und Verstehen); Regel: Ein Ding: 1.2; mehrere gleiche Dinge mit Zahlwort: 1.3; zwei Aufträge in einem Satz: 1.4; Verteilung: 1.2 × 8, 1.3 × 12, 1.4 × 12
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
| `read-do/auftrag-0` | Lege einen Tannenzapfen in den Eimer. — Lege einen Tannenzapfen in den Eimer. | {"bucket":{"pine-cone":1},"empty-basket":{}} | 1.2 |
| `read-do/auftrag-1` | Lege eine Beere in den Eimer. — Lege eine Beere in den Eimer. | {"empty-basket":{},"bucket":{"forest-berry":1}} | 1.2 |
| `read-do/auftrag-2` | Lege eine Feder in die Schüssel. — Lege eine Feder in die Schüssel. | {"bowl":{"forest-feather":1},"empty-basket":{}} | 1.2 |
| `read-do/auftrag-3` | Lege einen Pilz in den Eimer. — Lege einen Pilz in den Eimer. | {"empty-basket":{},"bucket":{"forest-mushroom":1}} | 1.2 |
| `read-do/auftrag-4` | Lege einen Stein in die Schüssel. — Lege einen Stein in die Schüssel. | {"bucket":{},"bowl":{"forest-stone":1}} | 1.2 |
| `read-do/auftrag-5` | Lege einen Pilz in den Korb. — Lege einen Pilz in den Korb. | {"bucket":{},"empty-basket":{"forest-mushroom":1}} | 1.2 |
| `read-do/auftrag-6` | Lege eine Eichel in den Korb. — Lege eine Eichel in den Korb. | {"bowl":{},"empty-basket":{"forest-nut":1}} | 1.2 |
| `read-do/auftrag-7` | Lege eine Beere in den Korb. — Lege eine Beere in den Korb. | {"empty-basket":{"forest-berry":1},"bowl":{}} | 1.2 |
| `read-do/auftrag-8` | Lege drei Federn in den Eimer. — Lege drei Federn in den Eimer. | {"empty-basket":{},"bucket":{"forest-feather":3}} | 1.3 |
| `read-do/auftrag-9` | Lege fünf Beeren in die Schüssel. — Lege fünf Beeren in die Schüssel. | {"bowl":{"forest-berry":5},"bucket":{}} | 1.3 |
| `read-do/auftrag-10` | Lege drei Eicheln in die Schüssel. — Lege drei Eicheln in die Schüssel. | {"bowl":{"forest-nut":3},"bucket":{}} | 1.3 |
| `read-do/auftrag-11` | Lege vier Äpfel in den Korb. — Lege vier Äpfel in den Korb. | {"empty-basket":{"forest-apple":4},"bucket":{}} | 1.3 |
| `read-do/auftrag-12` | Lege vier Blätter in den Korb. — Lege vier Blätter in den Korb. | {"bucket":{},"empty-basket":{"forest-leaf":4}} | 1.3 |
| `read-do/auftrag-13` | Lege fünf Federn in den Korb. — Lege fünf Federn in den Korb. | {"empty-basket":{"forest-feather":5},"bucket":{}} | 1.3 |
| `read-do/auftrag-14` | Lege zwei Steine in die Schüssel. — Lege zwei Steine in die Schüssel. | {"empty-basket":{},"bowl":{"forest-stone":2}} | 1.3 |
| `read-do/auftrag-15` | Lege drei Pilze in die Schüssel. — Lege drei Pilze in die Schüssel. | {"bowl":{"forest-mushroom":3},"bucket":{}} | 1.3 |
| `read-do/auftrag-16` | Lege zwei Blätter in den Eimer. — Lege zwei Blätter in den Eimer. | {"bucket":{"forest-leaf":2},"bowl":{}} | 1.3 |
| `read-do/auftrag-17` | Lege fünf Äpfel in den Korb. — Lege fünf Äpfel in den Korb. | {"empty-basket":{"forest-apple":5},"bucket":{}} | 1.3 |
| `read-do/auftrag-18` | Lege vier Eicheln in die Schüssel. — Lege vier Eicheln in die Schüssel. | {"bowl":{"forest-nut":4},"empty-basket":{}} | 1.3 |
| `read-do/auftrag-19` | Lege vier Federn in den Korb. — Lege vier Federn in den Korb. | {"bowl":{},"empty-basket":{"forest-feather":4}} | 1.3 |
| `read-do/auftrag-20` | Lege einen Tannenzapfen in den Korb und drei Beeren in den Eimer. — Lege einen Tannenzapfen in den Korb und drei Beeren in den Eimer. | {"bucket":{"forest-berry":3},"bowl":{},"empty-basket":{"pine-cone":1}} | 1.4 |
| `read-do/auftrag-21` | Lege vier Federn in die Schüssel und einen Stein in den Eimer. — Lege vier Federn in die Schüssel und einen Stein in den Eimer. | {"bowl":{"forest-feather":4},"empty-basket":{},"bucket":{"forest-stone":1}} | 1.4 |
| `read-do/auftrag-22` | Lege vier Beeren in den Eimer und einen Pilz in den Korb. — Lege vier Beeren in den Eimer und einen Pilz in den Korb. | {"bowl":{},"bucket":{"forest-berry":4},"empty-basket":{"forest-mushroom":1}} | 1.4 |
| `read-do/auftrag-23` | Lege zwei Äpfel in die Schüssel und zwei Steine in den Eimer. — Lege zwei Äpfel in die Schüssel und zwei Steine in den Eimer. | {"bowl":{"forest-apple":2},"bucket":{"forest-stone":2},"empty-basket":{}} | 1.4 |
| `read-do/auftrag-24` | Lege vier Blätter in den Eimer und zwei Federn in die Schüssel. — Lege vier Blätter in den Eimer und zwei Federn in die Schüssel. | {"empty-basket":{},"bucket":{"forest-leaf":4},"bowl":{"forest-feather":2}} | 1.4 |
| `read-do/auftrag-25` | Lege vier Pilze in den Eimer und zwei Beeren in den Korb. — Lege vier Pilze in den Eimer und zwei Beeren in den Korb. | {"bucket":{"forest-mushroom":4},"bowl":{},"empty-basket":{"forest-berry":2}} | 1.4 |
| `read-do/auftrag-26` | Lege drei Federn in die Schüssel und zwei Äpfel in den Korb. — Lege drei Federn in die Schüssel und zwei Äpfel in den Korb. | {"bowl":{"forest-feather":3},"bucket":{},"empty-basket":{"forest-apple":2}} | 1.4 |
| `read-do/auftrag-27` | Lege einen Tannenzapfen in den Eimer und zwei Eicheln in den Korb. — Lege einen Tannenzapfen in den Eimer und zwei Eicheln in den Korb. | {"bucket":{"pine-cone":1},"bowl":{},"empty-basket":{"forest-nut":2}} | 1.4 |
| `read-do/auftrag-28` | Lege drei Blätter in den Eimer und zwei Eicheln in die Schüssel. — Lege drei Blätter in den Eimer und zwei Eicheln in die Schüssel. | {"bucket":{"forest-leaf":3},"bowl":{"forest-nut":2},"empty-basket":{}} | 1.4 |
| `read-do/auftrag-29` | Lege drei Federn in den Korb und zwei Steine in die Schüssel. — Lege drei Federn in den Korb und zwei Steine in die Schüssel. | {"bowl":{"forest-stone":2},"empty-basket":{"forest-feather":3},"bucket":{}} | 1.4 |
| `read-do/auftrag-30` | Lege drei Beeren in die Schüssel und drei Steine in den Eimer. — Lege drei Beeren in die Schüssel und drei Steine in den Eimer. | {"empty-basket":{},"bucket":{"forest-stone":3},"bowl":{"forest-berry":3}} | 1.4 |
| `read-do/auftrag-31` | Lege einen Tannenzapfen in den Eimer und ein Blatt in die Schüssel. — Lege einen Tannenzapfen in den Eimer und ein Blatt in die Schüssel. | {"bowl":{"forest-leaf":1},"bucket":{"pine-cone":1},"empty-basket":{}} | 1.4 |

## Exact definitions

These definitions are the same finite data used by the game and review previews. Answer order may be shuffled during play. Coordinates/cells are zero based. Construction parts are `[shape, x, y, width, height, rotation]`; holes identify the two parts to insert.

```json
[
  {
    "id": "read-do/auftrag-0",
    "label": "Lege einen Tannenzapfen in den Eimer.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege einen Tannenzapfen in den Eimer.",
      "containers": [
        "bucket",
        "empty-basket"
      ],
      "supply": {
        "pine-cone": 3,
        "forest-nut": 3
      },
      "goal": {
        "bucket": {
          "pine-cone": 1
        },
        "empty-basket": {}
      },
      "answer": {
        "bucket": {
          "pine-cone": 1
        },
        "empty-basket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-1",
    "label": "Lege eine Beere in den Eimer.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege eine Beere in den Eimer.",
      "containers": [
        "empty-basket",
        "bucket"
      ],
      "supply": {
        "forest-berry": 3,
        "forest-apple": 3
      },
      "goal": {
        "empty-basket": {},
        "bucket": {
          "forest-berry": 1
        }
      },
      "answer": {
        "empty-basket": {},
        "bucket": {
          "forest-berry": 1
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-2",
    "label": "Lege eine Feder in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege eine Feder in die Schüssel.",
      "containers": [
        "bowl",
        "empty-basket"
      ],
      "supply": {
        "forest-feather": 3,
        "forest-leaf": 3
      },
      "goal": {
        "bowl": {
          "forest-feather": 1
        },
        "empty-basket": {}
      },
      "answer": {
        "bowl": {
          "forest-feather": 1
        },
        "empty-basket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-3",
    "label": "Lege einen Pilz in den Eimer.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege einen Pilz in den Eimer.",
      "containers": [
        "empty-basket",
        "bucket"
      ],
      "supply": {
        "forest-mushroom": 3,
        "forest-nut": 3
      },
      "goal": {
        "empty-basket": {},
        "bucket": {
          "forest-mushroom": 1
        }
      },
      "answer": {
        "empty-basket": {},
        "bucket": {
          "forest-mushroom": 1
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-4",
    "label": "Lege einen Stein in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege einen Stein in die Schüssel.",
      "containers": [
        "bucket",
        "bowl"
      ],
      "supply": {
        "forest-stone": 3,
        "forest-mushroom": 3
      },
      "goal": {
        "bucket": {},
        "bowl": {
          "forest-stone": 1
        }
      },
      "answer": {
        "bucket": {},
        "bowl": {
          "forest-stone": 1
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-5",
    "label": "Lege einen Pilz in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege einen Pilz in den Korb.",
      "containers": [
        "bucket",
        "empty-basket"
      ],
      "supply": {
        "forest-mushroom": 3,
        "forest-feather": 3
      },
      "goal": {
        "bucket": {},
        "empty-basket": {
          "forest-mushroom": 1
        }
      },
      "answer": {
        "bucket": {},
        "empty-basket": {
          "forest-mushroom": 1
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-6",
    "label": "Lege eine Eichel in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege eine Eichel in den Korb.",
      "containers": [
        "bowl",
        "empty-basket"
      ],
      "supply": {
        "forest-nut": 3,
        "forest-leaf": 3
      },
      "goal": {
        "bowl": {},
        "empty-basket": {
          "forest-nut": 1
        }
      },
      "answer": {
        "bowl": {},
        "empty-basket": {
          "forest-nut": 1
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-7",
    "label": "Lege eine Beere in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege eine Beere in den Korb.",
      "containers": [
        "empty-basket",
        "bowl"
      ],
      "supply": {
        "forest-berry": 3,
        "forest-leaf": 3
      },
      "goal": {
        "empty-basket": {
          "forest-berry": 1
        },
        "bowl": {}
      },
      "answer": {
        "empty-basket": {
          "forest-berry": 1
        },
        "bowl": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-8",
    "label": "Lege drei Federn in den Eimer.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege drei Federn in den Eimer.",
      "containers": [
        "empty-basket",
        "bucket"
      ],
      "supply": {
        "forest-feather": 5,
        "forest-stone": 3
      },
      "goal": {
        "empty-basket": {},
        "bucket": {
          "forest-feather": 3
        }
      },
      "answer": {
        "empty-basket": {},
        "bucket": {
          "forest-feather": 3
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-9",
    "label": "Lege fünf Beeren in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege fünf Beeren in die Schüssel.",
      "containers": [
        "bowl",
        "bucket"
      ],
      "supply": {
        "forest-berry": 6,
        "forest-apple": 3
      },
      "goal": {
        "bowl": {
          "forest-berry": 5
        },
        "bucket": {}
      },
      "answer": {
        "bowl": {
          "forest-berry": 5
        },
        "bucket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-10",
    "label": "Lege drei Eicheln in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege drei Eicheln in die Schüssel.",
      "containers": [
        "bowl",
        "bucket"
      ],
      "supply": {
        "forest-nut": 5,
        "forest-apple": 3
      },
      "goal": {
        "bowl": {
          "forest-nut": 3
        },
        "bucket": {}
      },
      "answer": {
        "bowl": {
          "forest-nut": 3
        },
        "bucket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-11",
    "label": "Lege vier Äpfel in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege vier Äpfel in den Korb.",
      "containers": [
        "empty-basket",
        "bucket"
      ],
      "supply": {
        "forest-apple": 6,
        "forest-berry": 3
      },
      "goal": {
        "empty-basket": {
          "forest-apple": 4
        },
        "bucket": {}
      },
      "answer": {
        "empty-basket": {
          "forest-apple": 4
        },
        "bucket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-12",
    "label": "Lege vier Blätter in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege vier Blätter in den Korb.",
      "containers": [
        "bucket",
        "empty-basket"
      ],
      "supply": {
        "forest-leaf": 6,
        "forest-berry": 3
      },
      "goal": {
        "bucket": {},
        "empty-basket": {
          "forest-leaf": 4
        }
      },
      "answer": {
        "bucket": {},
        "empty-basket": {
          "forest-leaf": 4
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-13",
    "label": "Lege fünf Federn in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege fünf Federn in den Korb.",
      "containers": [
        "empty-basket",
        "bucket"
      ],
      "supply": {
        "forest-feather": 6,
        "pine-cone": 3
      },
      "goal": {
        "empty-basket": {
          "forest-feather": 5
        },
        "bucket": {}
      },
      "answer": {
        "empty-basket": {
          "forest-feather": 5
        },
        "bucket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-14",
    "label": "Lege zwei Steine in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege zwei Steine in die Schüssel.",
      "containers": [
        "empty-basket",
        "bowl"
      ],
      "supply": {
        "forest-stone": 4,
        "forest-apple": 3
      },
      "goal": {
        "empty-basket": {},
        "bowl": {
          "forest-stone": 2
        }
      },
      "answer": {
        "empty-basket": {},
        "bowl": {
          "forest-stone": 2
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-15",
    "label": "Lege drei Pilze in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege drei Pilze in die Schüssel.",
      "containers": [
        "bowl",
        "bucket"
      ],
      "supply": {
        "forest-mushroom": 5,
        "forest-berry": 3
      },
      "goal": {
        "bowl": {
          "forest-mushroom": 3
        },
        "bucket": {}
      },
      "answer": {
        "bowl": {
          "forest-mushroom": 3
        },
        "bucket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-16",
    "label": "Lege zwei Blätter in den Eimer.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege zwei Blätter in den Eimer.",
      "containers": [
        "bucket",
        "bowl"
      ],
      "supply": {
        "forest-leaf": 4,
        "forest-feather": 3
      },
      "goal": {
        "bucket": {
          "forest-leaf": 2
        },
        "bowl": {}
      },
      "answer": {
        "bucket": {
          "forest-leaf": 2
        },
        "bowl": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-17",
    "label": "Lege fünf Äpfel in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege fünf Äpfel in den Korb.",
      "containers": [
        "empty-basket",
        "bucket"
      ],
      "supply": {
        "forest-apple": 6,
        "forest-nut": 3
      },
      "goal": {
        "empty-basket": {
          "forest-apple": 5
        },
        "bucket": {}
      },
      "answer": {
        "empty-basket": {
          "forest-apple": 5
        },
        "bucket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-18",
    "label": "Lege vier Eicheln in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege vier Eicheln in die Schüssel.",
      "containers": [
        "bowl",
        "empty-basket"
      ],
      "supply": {
        "forest-nut": 6,
        "forest-stone": 3
      },
      "goal": {
        "bowl": {
          "forest-nut": 4
        },
        "empty-basket": {}
      },
      "answer": {
        "bowl": {
          "forest-nut": 4
        },
        "empty-basket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-19",
    "label": "Lege vier Federn in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege vier Federn in den Korb.",
      "containers": [
        "bowl",
        "empty-basket"
      ],
      "supply": {
        "forest-feather": 6,
        "forest-leaf": 3
      },
      "goal": {
        "bowl": {},
        "empty-basket": {
          "forest-feather": 4
        }
      },
      "answer": {
        "bowl": {},
        "empty-basket": {
          "forest-feather": 4
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-20",
    "label": "Lege einen Tannenzapfen in den Korb und drei Beeren in den Eimer.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege einen Tannenzapfen in den Korb und drei Beeren in den Eimer.",
      "containers": [
        "bucket",
        "bowl",
        "empty-basket"
      ],
      "supply": {
        "pine-cone": 3,
        "forest-berry": 5,
        "forest-stone": 3
      },
      "goal": {
        "bucket": {
          "forest-berry": 3
        },
        "bowl": {},
        "empty-basket": {
          "pine-cone": 1
        }
      },
      "answer": {
        "bucket": {
          "forest-berry": 3
        },
        "bowl": {},
        "empty-basket": {
          "pine-cone": 1
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-21",
    "label": "Lege vier Federn in die Schüssel und einen Stein in den Eimer.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege vier Federn in die Schüssel und einen Stein in den Eimer.",
      "containers": [
        "bowl",
        "empty-basket",
        "bucket"
      ],
      "supply": {
        "forest-feather": 6,
        "forest-stone": 3,
        "forest-apple": 3
      },
      "goal": {
        "bowl": {
          "forest-feather": 4
        },
        "empty-basket": {},
        "bucket": {
          "forest-stone": 1
        }
      },
      "answer": {
        "bowl": {
          "forest-feather": 4
        },
        "empty-basket": {},
        "bucket": {
          "forest-stone": 1
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-22",
    "label": "Lege vier Beeren in den Eimer und einen Pilz in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege vier Beeren in den Eimer und einen Pilz in den Korb.",
      "containers": [
        "bowl",
        "bucket",
        "empty-basket"
      ],
      "supply": {
        "forest-berry": 6,
        "forest-mushroom": 3,
        "forest-nut": 3
      },
      "goal": {
        "bowl": {},
        "bucket": {
          "forest-berry": 4
        },
        "empty-basket": {
          "forest-mushroom": 1
        }
      },
      "answer": {
        "bowl": {},
        "bucket": {
          "forest-berry": 4
        },
        "empty-basket": {
          "forest-mushroom": 1
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-23",
    "label": "Lege zwei Äpfel in die Schüssel und zwei Steine in den Eimer.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege zwei Äpfel in die Schüssel und zwei Steine in den Eimer.",
      "containers": [
        "bowl",
        "bucket",
        "empty-basket"
      ],
      "supply": {
        "forest-apple": 4,
        "forest-stone": 4,
        "forest-feather": 3
      },
      "goal": {
        "bowl": {
          "forest-apple": 2
        },
        "bucket": {
          "forest-stone": 2
        },
        "empty-basket": {}
      },
      "answer": {
        "bowl": {
          "forest-apple": 2
        },
        "bucket": {
          "forest-stone": 2
        },
        "empty-basket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-24",
    "label": "Lege vier Blätter in den Eimer und zwei Federn in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege vier Blätter in den Eimer und zwei Federn in die Schüssel.",
      "containers": [
        "empty-basket",
        "bucket",
        "bowl"
      ],
      "supply": {
        "forest-leaf": 6,
        "forest-feather": 4,
        "forest-nut": 3
      },
      "goal": {
        "empty-basket": {},
        "bucket": {
          "forest-leaf": 4
        },
        "bowl": {
          "forest-feather": 2
        }
      },
      "answer": {
        "empty-basket": {},
        "bucket": {
          "forest-leaf": 4
        },
        "bowl": {
          "forest-feather": 2
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-25",
    "label": "Lege vier Pilze in den Eimer und zwei Beeren in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege vier Pilze in den Eimer und zwei Beeren in den Korb.",
      "containers": [
        "bucket",
        "bowl",
        "empty-basket"
      ],
      "supply": {
        "forest-mushroom": 6,
        "forest-berry": 4,
        "forest-nut": 3
      },
      "goal": {
        "bucket": {
          "forest-mushroom": 4
        },
        "bowl": {},
        "empty-basket": {
          "forest-berry": 2
        }
      },
      "answer": {
        "bucket": {
          "forest-mushroom": 4
        },
        "bowl": {},
        "empty-basket": {
          "forest-berry": 2
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-26",
    "label": "Lege drei Federn in die Schüssel und zwei Äpfel in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege drei Federn in die Schüssel und zwei Äpfel in den Korb.",
      "containers": [
        "bowl",
        "bucket",
        "empty-basket"
      ],
      "supply": {
        "forest-feather": 5,
        "forest-apple": 4,
        "forest-stone": 3
      },
      "goal": {
        "bowl": {
          "forest-feather": 3
        },
        "bucket": {},
        "empty-basket": {
          "forest-apple": 2
        }
      },
      "answer": {
        "bowl": {
          "forest-feather": 3
        },
        "bucket": {},
        "empty-basket": {
          "forest-apple": 2
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-27",
    "label": "Lege einen Tannenzapfen in den Eimer und zwei Eicheln in den Korb.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege einen Tannenzapfen in den Eimer und zwei Eicheln in den Korb.",
      "containers": [
        "bucket",
        "bowl",
        "empty-basket"
      ],
      "supply": {
        "pine-cone": 3,
        "forest-nut": 4,
        "forest-stone": 3
      },
      "goal": {
        "bucket": {
          "pine-cone": 1
        },
        "bowl": {},
        "empty-basket": {
          "forest-nut": 2
        }
      },
      "answer": {
        "bucket": {
          "pine-cone": 1
        },
        "bowl": {},
        "empty-basket": {
          "forest-nut": 2
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-28",
    "label": "Lege drei Blätter in den Eimer und zwei Eicheln in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege drei Blätter in den Eimer und zwei Eicheln in die Schüssel.",
      "containers": [
        "bucket",
        "bowl",
        "empty-basket"
      ],
      "supply": {
        "forest-leaf": 5,
        "forest-nut": 4,
        "forest-stone": 3
      },
      "goal": {
        "bucket": {
          "forest-leaf": 3
        },
        "bowl": {
          "forest-nut": 2
        },
        "empty-basket": {}
      },
      "answer": {
        "bucket": {
          "forest-leaf": 3
        },
        "bowl": {
          "forest-nut": 2
        },
        "empty-basket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-29",
    "label": "Lege drei Federn in den Korb und zwei Steine in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege drei Federn in den Korb und zwei Steine in die Schüssel.",
      "containers": [
        "bowl",
        "empty-basket",
        "bucket"
      ],
      "supply": {
        "forest-feather": 5,
        "forest-stone": 4,
        "pine-cone": 3
      },
      "goal": {
        "bowl": {
          "forest-stone": 2
        },
        "empty-basket": {
          "forest-feather": 3
        },
        "bucket": {}
      },
      "answer": {
        "bowl": {
          "forest-stone": 2
        },
        "empty-basket": {
          "forest-feather": 3
        },
        "bucket": {}
      }
    }
  },
  {
    "id": "read-do/auftrag-30",
    "label": "Lege drei Beeren in die Schüssel und drei Steine in den Eimer.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege drei Beeren in die Schüssel und drei Steine in den Eimer.",
      "containers": [
        "empty-basket",
        "bucket",
        "bowl"
      ],
      "supply": {
        "forest-berry": 5,
        "forest-stone": 5,
        "forest-apple": 3
      },
      "goal": {
        "empty-basket": {},
        "bucket": {
          "forest-stone": 3
        },
        "bowl": {
          "forest-berry": 3
        }
      },
      "answer": {
        "empty-basket": {},
        "bucket": {
          "forest-stone": 3
        },
        "bowl": {
          "forest-berry": 3
        }
      }
    }
  },
  {
    "id": "read-do/auftrag-31",
    "label": "Lege einen Tannenzapfen in den Eimer und ein Blatt in die Schüssel.",
    "question": {
      "kind": "act",
      "prompt": "Lies und tu es.",
      "text": "Lege einen Tannenzapfen in den Eimer und ein Blatt in die Schüssel.",
      "containers": [
        "bowl",
        "bucket",
        "empty-basket"
      ],
      "supply": {
        "pine-cone": 3,
        "forest-leaf": 3,
        "forest-mushroom": 3
      },
      "goal": {
        "bowl": {
          "forest-leaf": 1
        },
        "bucket": {
          "pine-cone": 1
        },
        "empty-basket": {}
      },
      "answer": {
        "bowl": {
          "forest-leaf": 1
        },
        "bucket": {
          "pine-cone": 1
        },
        "empty-basket": {}
      }
    }
  }
]
```
