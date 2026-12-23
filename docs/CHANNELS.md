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
| Test controls | — | **Orte & Wetter** beside the marker (`js/friends/test-panel.js`): puts Fuchs at a place in the forest at once, keeps rain, no rain, morning, afternoon or evening until the same button is tapped again |

`FK.CHANNEL` (`js/core/channel.js`) is `'main'` on every real host. The site deploy marks only the published development copy (`window.WALDPOST_DEV_SITE = true`, which sets `FK.DEV_SITE` and the `'dev'` channel). A local test server defaults to `'dev'`; use `?channel=main` to see the children's version locally.

## «Wer spielt?»

Every fresh app start shows **«Wer spielt?»** (`js/friends/players.js`, `js/core/player.js`): cards with only a picture and a name, three in version 11 and four from version 12.

- **The child** (Ahornblatt; the cards are one set of painted forest finds, never an animal, because the fox is the game's own character; with the name typed once in **Einstellungen → Spieler → Namen der Kinder**, a fold that stands open while a name is missing, and kept only on this device; «Kind» until then): the children's version with the existing save and play log.
- **The kindergarten child** (from version 12, see [below](#the-kindergarten-child-comes-with-version-12); Birkenblatt; named in the same place, «Kind 2» until then): the children's version with only the [kindergarten Rätsel](../design/LEVELS.md), her own save (`farbtupf.friends.child2.v1`, `farbtupf.puzzles.child2.v1`, `farbtupf.ratings.child2.v1`, `farbtupf.kindergarten.child2.v1` for the Rätsel switched on or off in her Settings) and her own play log. In the development copy **Einstellungen → Spieler → Als Kindergartenkind ausprobieren** opens the same game with a development save and no log.
- **Gast** (Tannenzapfen): the children's version with its own save (`farbtupf.friends.guest.v1`, `farbtupf.puzzles.guest.v1`, `farbtupf.ratings.guest.v1`) and no play log. **Einstellungen → Spieler → Gast neu starten** clears only that save.
- **Entwicklung** (Eichel): after the parent question, the development copy, once it is checked to be published and reachable. Its own save, no play log.

One solved parent question opens every adult menu for **one minute** on that device, counted from the last adult menu opened or from leaving Settings, also after a reload and in both copies (`js/core/adult.js`). It ends early when one of the children starts a Rätsel from a letter; a guest and the development copy do not end it.

Below the cards the screen shows the installed and published versions of both copies with one update button, so updates are done here. **Einstellungen → Spieler → Spieler wechseln** returns to the screen. The choice lasts one app session and is never remembered: the development copy returns to the children's version by itself after **two minutes in the background** or in any fresh app session that did not enter it from «Wer spielt?». A local test server shows the screen only with `?players=1`. Both copies share one origin, so they use separate storage keys and separate offline caches; the children's service worker neither answers nor deletes anything under `dev/`.

### The kindergarten child comes with version 12

The owner's plan (23 Dec 2026): version 11 is everything on `dev` except the kindergarten child, version 12 adds her. All her code ships in version 11, switched off by one line, `KINDERGARTEN_FROM = 12` in `js/core/player.js`. It compares with `FK.VERSION`, so releases 11.0, 11.1, … can be made while she is still being prepared, and the release of 12.0 shows her card and name field without another change. To release her earlier or later, change that number.

Until then an adult plays her game in the development copy, which always has her latest selection:

- In the children's version, **Einstellungen → Spieler → Als Kindergartenkind ausprobieren** opens the development copy directly in her game. The same button is in the development copy's own settings.
- **Kindergarten-Test neu starten** (development copy, in her game) clears only that test game, for a first day from the start.
- On a local test server `?players=1&kindergarten=1` shows her card as in version 12.

## Working on the development version

1. Make changes on `dev` (or a feature branch merged into `dev`), bump the development build number with `node tools/dev-version.cjs patch` (10.1.3 → 10.1.4) and push. The number is part of the offline cache name: without a bump, installed development copies keep the previous build. The command also writes the file hashes in `sw.js`: installed copies download only files whose hash changed and go on with an interrupted download. Every downloaded file is checked against its hash. If the web server still hands out an older copy, it is asked for again, and otherwise the installed version stays until the next check. After any later change to an offline file run `node tools/dev-version.cjs hashes`. `tests/dev-version.test.cjs` checks that `sw.js` matches and that the development build continues the children's version (10.1.x for 10.1). When the checks (**Puzzle contract**) pass, the **Publish site** workflow republishes `…/dev/`; the children's version stays as it is. Its installed app picks up the new development copy through the normal update check while in development mode.
2. Review the changed Rätsel in the development version (Rätsel-Prüfung). Approvals go to the `puzzle-review-data` branch as before.

## Releasing to the children

Release only when every Rätsel is approved in the development version.

1. `git fetch origin puzzle-review-data dev main`, check out `dev`.
2. `node tools/dev-version.cjs release`: the children's version goes to the next minor version and the development build starts again from it (main 10.1 → 10.2, dev 10.1.7 → 10.2.0); `node tools/dev-version.cjs release major` goes to the next main version instead (main 10.2 → 11.0, dev → 11.0.0), when the owner calls the release version 11 or 12. The cache identifier in `sw.js` changes with it. The release commit names the build it came from ("Release 10.2 = Entwicklung 10.1.7").
3. `node tools/release-manifest.cjs` — asks the real app which Rätsel the published approvals release and writes `js/friends/released.js`. It stops when a Rätsel is not approved (`--allow-unapproved` releases without it). Then `node tools/dev-version.cjs hashes`, because the file is part of the offline copy.
4. Run the checks in [Development](DEVELOPMENT.md), including `tests/release-channel.test.cjs` (every released Rätsel matches its current revision) and `tests/release-channel-browser.cjs`.
5. Commit on `dev`, then fast-forward `main` to it and push both. The workflow publishes both copies; the children's app updates at its next idle update check, keeping save and play log.

At a release (development build 0) a code change to a released Rätsel without a new release list fails `tests/release-channel.test.cjs`, because it would hide that Rätsel in the children's version until it is reviewed and released again. On later development builds (10.2.1, 10.2.2, …) a released Rätsel may change on purpose; the test then only lists it as one to review again, and `node tools/release-manifest.cjs` must include its new approved revision before the next release.

## One-time setup

**Settings → Pages → Build and deployment → Source: GitHub Actions.** Until then GitHub keeps publishing `main` from the branch: the children's version works, and Entwicklermodus reports that the development version is not published yet.
