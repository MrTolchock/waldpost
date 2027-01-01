# Children's version and development version

Since **10.0.0** Waldpost exists twice on the same site:

| | Children's version (`main`) | Development version (`dev`) |
| --- | --- | --- |
| Address | <https://mrtolchock.github.io/waldpost/> | <https://mrtolchock.github.io/waldpost/dev/> (opened from Settings) |
| Branch | `main` | `dev` |
| Rätsel | exactly those in [`js/friends/released.js`](../js/friends/released.js), each at its released revision | every Rätsel; release follows the live approvals on GitHub |
| Rätsel-Prüfung | none (Rätsel-Galerie only), no GitHub traffic | full review and GitHub sync ([review storage](REVIEW-STORAGE.md)) |
| Save | `farbtupf.friends.v1` … | own save (`farbtupf.friends.development.v1`, `farbtupf.puzzles.development.v1`) |
| Play log | records ([play log](PLAY-LOG.md)) | records nothing; never touches the children's log |
| Version | `FK.VERSION`, major.minor, e.g. **10.1** | the children's version plus a build number, `FK.DEV_VERSION`, e.g. **ENTWICKLUNG 10.1.3** |
| Marker | — | **ENTWICKLUNG** *build number* in forest navigation; Settings → App-Version shows both |
| Test controls | — | **Orte & Wetter** beside the marker (`js/friends/test-panel.js`): puts Fuchs at a place in the forest at once, keeps rain, no rain, morning, afternoon or evening until the same button is tapped again, plays a friend's thank-you («Dankeschön»); its «Tempo-Test» measures the pictures per second at the most demanding places by itself (`js/friends/speed-test.js`) |

`FK.CHANNEL` (`js/core/channel.js`) is `'main'` on every real host. The site deploy marks only the published development copy (`window.WALDPOST_DEV_SITE = true`, which sets `FK.DEV_SITE` and the `'dev'` channel). A local test server defaults to `'dev'`; use `?channel=main` to see the children's version locally.

## «Wer spielt?»

Every fresh app start shows **«Wer spielt?»** (`js/friends/players.js`, `js/core/player.js`): a large card per child with picture, name and whether a letter waits, a small one for a guest, and a lock for the parents. A child can only choose who plays (the guest needs an adult); the leaf with the name in the forest leads back here, and the same player goes straight on. Everything else is behind a small calculation, in the [parents' area](#the-parents-area).

- **The child** (Ahornblatt; the pictures are one set of painted forest finds, never an animal, because the fox is the game's own character; «Kind 1» until a name is typed): the children's version with the existing save and play log.
- **The kindergarten child** (from version 12, see [below](#the-kindergarten-child-comes-with-version-12); Birkenblatt; «Kind 2» until a name is typed): the children's version with the [kindergarten Rätsel](../design/LEVELS.md), her own save (`farbtupf.friends.child2.v1`, `farbtupf.puzzles.child2.v1`, `farbtupf.ratings.child2.v1`, `farbtupf.kindergarten.child2.v1` for the Rätsel switched on or off) and her own play log.
- **Gast** (Tannenzapfen): the children's version with its own save (`farbtupf.friends.guest.v1`, `farbtupf.puzzles.guest.v1`, `farbtupf.ratings.guest.v1`) and no play log. A guest's game is a game beside the children's rounds, so the calculation for parents is asked every time, also within the minute in which it is otherwise not asked again.

The choice lasts one app session and is never remembered. A local test server shows the screen only with `?players=1`.

### The parents' area

The lock on «Wer spielt?», in the forest and at the end of a round leads to it (`js/ui/parent-gate.js`, `js/core/adult.js`, `js/friends/settings.js`).

- **Calculation.** A small multiplication on a keypad (owner, 24 Dec 2026: simple as before, instead of the four-digit code of 12.0.8 to 12.0.13). Five wrong answers pause the keypad for a minute. It keeps young children out; it is no protection against an adult.
- **One minute.** After a correct answer nothing is asked for one minute, counted from leaving the area, also after a reload and in both copies. In the children's version it ends early when a round is started or a child starts a Rätsel from a letter; the development copy never ends it early.
- **Neue Runde** (opens first): the number of letters and the start, for the child chosen at the top. It can hand the device from one child to the other ([letter sessions](LETTER-SESSIONS.md)).
- **[Lernstand](LERNSTAND.md)**, **Rätsel** (switches per child, recommendations, and on `dev` the Rätsel-Prüfung) and **App** (sounds, names, versions and updates, development copy, play log, licences).

### The development copy

**Entwicklung** in the parents' area, or **App → Entwicklung öffnen**, opens it once it is checked to be published and reachable. Both children appear there too, each with a test save (`farbtupf.friends.development.v1`, `farbtupf.friends.development.child2.v1`) and no play log; their real saves are never written there. **Zur Kinderversion** leads back, and it returns by itself after **two minutes in the background** or in any fresh app session that did not enter it from the parents' area. Both copies share one origin, so they use separate storage keys and separate offline caches; the children's service worker neither answers nor deletes anything under `dev/`.

### The kindergarten child comes with version 12

The owner's plan (23 Dec 2026): version 11 is everything on `dev` except the kindergarten child, version 12 adds her. All her code ships in version 11, switched off by one line, `KINDERGARTEN_FROM = 12` in `js/core/player.js`. It compares with `FK.VERSION`, so releases 11.0, 11.1, … can be made while she is still being prepared, and the release of 12.0 shows her card and name field without another change. To release her earlier or later, change that number.

Until then an adult plays her game in the development copy, which always has her latest selection:

- **Kind 2** on «Wer spielt?» of the development copy opens her game with a test save.
- **App → Testspiel des Kindergartenkindes → Neu starten** (development copy) clears only that test game, for a first day from the start.
- On a local test server `?players=1&kindergarten=1` shows her card as in version 12.

## Working on the development version

1. Make changes on `dev` (or a feature branch merged into `dev`), bump the development build number with `node tools/dev-version.cjs patch` (10.1.3 → 10.1.4) and push. The number is part of the offline cache name: without a bump, installed development copies keep the previous build. The command also writes the file hashes in `sw.js`: installed copies download only files whose hash changed and go on with an interrupted download. Every downloaded file is checked against its hash. If the web server still hands out an older copy, it is asked for again, and otherwise the installed version stays until the next check. After any later change to an offline file run `node tools/dev-version.cjs hashes`. `tests/dev-version.test.cjs` checks that `sw.js` matches and that the development build continues the children's version (10.1.x for 10.1). When the checks (**Puzzle contract**) pass, the **Publish site** workflow republishes `…/dev/`; the children's version stays as it is. Its installed app picks up the new development copy through the normal update check while in development mode.
2. Review the changed Rätsel in the development version (Rätsel-Prüfung). Approvals go to the `puzzle-review-data` branch as before.

## Releasing to the children

Release only when every Rätsel is approved in the development version.

The skill [waldpost-release](../.claude/skills/waldpost-release/SKILL.md) leads through it with `tools/release.cjs`, for the whole development version or only some fixes. The release commit names the build it came from ("Release 10.2 = Entwicklung 10.1.7"), and `js/friends/released.js` lists the Rätsel the published approvals release, asked from the real app.

GitHub checks the same content only once: a passed check leaves a marker named after the git tree (kept 14 days), so the same content on `dev` or `main` is published at once.

At a release (development build 0) a code change to a released Rätsel without a new release list fails `tests/release-channel.test.cjs`, because it would hide that Rätsel in the children's version until it is reviewed and released again. On later development builds (10.2.1, 10.2.2, …) a released Rätsel may change on purpose; the test then only lists it as one to review again, and `node tools/release-manifest.cjs` must include its new approved revision before the next release.

## One-time setup

**Settings → Pages → Build and deployment → Source: GitHub Actions.** Until then GitHub keeps publishing `main` from the branch: the children's version works, and Entwicklermodus reports that the development version is not published yet.
