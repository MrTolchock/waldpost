# Lernstand

**Eltern → Lernstand** answers three questions of a parent, for either child, whoever is playing: what does the child find hard, what is new, and what takes long. Code: `js/friends/child-stats.js` (numbers) and `js/friends/settings.js` (page).

| On the page | How it is worked out |
|---|---|
| Diese Woche | Today and the six days before: played minutes per day (time in a Rätsel with the app in front), letters and finished rounds |
| Findet … gerade schwer | Fewer than **six in ten** of the last ten Aufgaben of a Rätsel solved at the first try, from **eight** Aufgaben on. The [rating system](../design/LEVELS.md#rating-system-entwicklung-1023) aims at about three in four, so 75 % is normal and not a sign of weakness |
| Neu geschafft | A Kann-Satz of the [Lernweg](../design/LEVELS.md) reached in the last seven days, one per Rätsel. The play log is replayed through the rating system for it, so it needs no extra data; the same evidence as for «Kann» is needed |
| Braucht viel Zeit | The usual time per Aufgabe (the median of the last twenty solved ones) is more than **1.8 times** the child's usual time over all Rätsel, once three Rätsel have a time. The time **per step** must be more than 1.8 times the usual one too: a way of eight arrows for the Reh takes longer than one tap without being hard. Steps are the taps the solution needs (`steps` in `child-stats.js`) |
| Alle Rätsel | Per skill: the Kann-Satz («Kann») or the step in work («Übt»), the last ten first tries as dots, the usual time, and on tap the Aufgaben missed lately with the first answer |

- **«Kann»** needs **ten Aufgaben** of the Rätsel on **two different days** (12.4). Until then the page says «Übt», so five lucky taps are no skill. Results older than the play log (about six weeks) count once they are ten or more.
- **First try** is the first answer of an Aufgabe seen from its start. Hands-on Rätsel count the first check. An interrupted Aufgabe that is opened again keeps its first answer and adds its time.
- **«Zusammen ansehen»** opens five Aufgaben of a hard Rätsel, the missed ones first, for parent and child together. It writes no log, rating or letter and returns to the Lernstand.
- Nothing is sent anywhere. The page only reads the play log and the ratings on this device. A guest has no log and so no Lernstand. In the development copy the page reads the children's real log and never writes it; ratings of tests there stay separate.
- Never show Stufen numbers («1.2»), only Kann-Sätze.

Checks: `node --test tests/child-stats.test.cjs` and `node tests/parents-browser.cjs`, both with invented results.
