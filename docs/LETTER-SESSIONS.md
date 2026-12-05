# Letter-limited play sessions

Open **Einstellungen → Briefe pro Spielrunde** through the adult gate. Choose **1–10 letters** with the slider (default 3; a journey saved earlier with more letters keeps its limit until it is changed). One letter is one puzzle containing five iterations. There is no clock, countdown or time limit.

Before the first letter is opened, changing the number updates that new journey. Once a journey has started, its limit stays fixed; a changed selection is saved for the next one. **Neue Briefreise starten** is the parent-only way to begin a fresh journey, including after game over. It starts in the den with an arriving letter. Existing drawing records, puzzle reviews and interrupted puzzle work remain saved.

The world toolbar shows completed letters as **0/3**, **1/3**, etc., using the current journey’s fixed limit. This is a status, not a letter button. It sits immediately left of the map and shares the round frame, size and shadow of map/settings; longer counts such as 10/10 fit inside the same circle. Open arriving letters at the den/courier; letters have no voice playback control. The map shows the fox’s location with one steady dot, drawn above every pin so it is never hidden.

The child loop is:

1. Start in the den and open the pictured letter that came through the flap. The den has no toolbar letter button and no door then: opening the letter leaves the den by itself, and so does a tap anywhere beside the opened letter (Escape only puts it aside). The door (**Nach draussen**) appears only when Fuchs comes home in the middle of a journey with letters still open, or while no letter can come yet (no Rätsel released), so the forest stays reachable.
2. Walk to the friend on that letter. Only that character can open an approved puzzle. Other characters can be visited but give no puzzle. Direct puzzle routes and the former free-play gallery cannot open extra child rounds.
3. Solve the five iterations and celebrate. A completed puzzle spends exactly one letter; incorrect answers or reopening unfinished work do not.
4. If letters remain, walk a long distance (28–34 m, usually ahead in view; a routed approach 26–38 m where the way bends) to the waiting courier for the next invitation and walk to its friend.
5. After the final puzzle, the guide points to the den. No more letters or puzzles are available. Walk home; Fuchs lies down to sleep and the game ends.

The sleeping end screen offers only adult settings. Escape, back navigation, refresh and offline reopening cannot grant another letter or restart the game. A parent must start the next journey. Every launch begins inside the den; reopening an unfinished journey retains its existing invitation and remaining allowance.

**Rätsel-Prüfung** in Settings opens the adult catalogue/review workbench; **Rätsel-Galerie** next to it shows only signed-off puzzles, filtered by friend, and plays a round of five tasks that changes no game state or letter. It lists all 16 Rätsel and 627 Aufgaben, and supports real previews and individual sign-off. These previews do not spend letters or alter the child's journey. There is no Waldspiele shortcut in the child toolbar or den. The painting table and picture pile stay in the den background. Drawing/saved-picture icons and routes are removed; older local drawing data is retained.

The optional timer implementation, UI, styles and tests are retired under `legacy/retired-timer/`. Its old storage key is preserved but never read by the active app. Drawings and historical saves are not cleared. Older mail saves gain a bounded session without resetting their recipient or lifetime completed-letter count; a save waiting at the courier begins with one completed letter in the new session.

Friends come from a persisted shuffled bag: each friend appears once before the next bag, with no immediate repeat at a boundary. A parent restart chooses a different first recipient, including when restarting an unfinished journey. Reloading preserves the current invitation and remaining order. Legacy invitations retain their recipient. Each of the twelve letter friends has a thematically suitable Rätsel ([current assignments](RIDDLE-FRIENDS.md)) and uses a saved shuffled bag of approved Rätsel, preferring a different interaction from the preceding puzzle when the remaining choices allow it; unfinished puzzles resume unchanged. A letter goes only to a friend whose puzzles are signed off in the review: a friend who is not yet ready stays in the bag and is passed over (the game passes `eligible` to `FriendsState.create`); if nobody is ready (first start offline, or a network that blocks the review data), no letter is delivered: the den shows no envelope, Fuchs says that no letter has come yet, and Settings tells the adult that the review data is missing. The letter comes through the flap as soon as a Rätsel is released (9.4.47, release review R-1).

The session allowance and end phases are part of the existing transactional FriendsState save. A failed write cannot spend a letter, grant a fresh allowance or claim a completed session. Review approvals remain a separate requirement for every playable puzzle.

This journey state persists automatically; there is no manual game-save export. Settings offers a separate [local gameplay log](PLAY-LOG.md) with exact iterations, attempts, active task times and flow observations, downloadable as JSON for AI analysis. Clearing the log leaves the journey, allowance, unfinished tasks and review decisions intact.

Validation: `node --test tests/*.test.cjs` and `node tests/letter-sessions-browser.cjs`. The browser suite covers real parent controls, gallery access, invited/non-invited character clicks, whole five-task rounds, the courier, a home route, sleep/game over, reload/offline persistence and the parent-only restart at phone/tablet sizes.

Fisch has the two current Rätsel **Mengen addieren** and **Mengen vergleichen**, both using fish groups. Fisch joins new invitation bags once a current Rätsel is approved. An existing unfinished Fisch invitation keeps its recipient and journey progress. The historical `friends-fish` counting activity remains retired.
