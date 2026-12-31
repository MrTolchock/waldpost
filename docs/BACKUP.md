# Sicherung: one file for progress and play log

All progress lives in the browser storage of one device **and one web address**. It is lost when website data is deleted, on a new device, and when the game moves to another address. **Eltern → App → Sicherung** saves everything about both children as one file (`waldpost-spielstand-YYYY-MM-DD.json`) and loads it again. The same file is what the owner sends for analysis; it replaced the separate play log export. Code: `js/core/backup.js`, the screen in `js/friends/settings.js`.

## The file

| Field | Content |
| --- | --- |
| `format`, `schema`, `appVersion`, `savedAt` | `waldpost-spielstand`, 1 |
| `children.child`, `children.child2` | school child and kindergarten child, each with `journey`, `ratings` (the game's real ones), `rounds` (Rätsel memory), `choices` (switched-on Rätsel) and `log` ([play log](PLAY-LOG.md), compact) |
| `shared` | sound settings and the stone towers |

Never in the file: the children's names, the GitHub sign-in, the Rätsel-Prüfung, the guest's game and the development copy's test games. It is still learning data about children: do not put it in the repository.

`node tools/play-log-file.cjs <file>` lists what is in it and writes a readable play log; `node tools/level-report.cjs <file>` reads it directly. Both also read the older `waldpost-spielprotokoll-….json`.

## Loading

- The adult chooses which children to load and sees the letters and the last day of play in the file and on the device. A child who has played on since the file was made is not preselected.
- A chosen child is replaced completely (a part missing in the file is removed), or nothing changes when a write fails. Then the page starts anew at «Wer spielt?»; the old page writes nothing more (`FK.friends.close`).
- What was there before is kept in IndexedDB; **Zurückholen** brings it back (one step).
- Sound settings and towers are only filled in where the device has none. Names are typed again on a new device.
- Damaged, incomplete, foreign and newer files are refused before anything is written, also a journey this version cannot continue.
- **Development copy:** saving reads the children's real games, loading fills only the test games, without the play log (they never use one, and a second copy does not fit). So a file can be tried there without risk.

A new storage key that belongs to a child's progress must be added to `keys()` and `PARTS` in `js/core/backup.js`.
