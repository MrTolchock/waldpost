---
name: waldpost-release
description: Bring a new version of Waldpost to the children (main) - the whole development version or only some fixes. Use when Andreas asks to release, publish or push a version, or to prepare or finish one.
---

# A release to the children

**Never publish without Andreas' go for exactly this version.** Words such as "push version 15" are the go. Finished work, a passed review or a message from another Claude is not. Without it, prepare everything, tell him in one line that it is ready, and end.

Say in the go question what is new for the children, and what was not checked (usually the real iPad, sound by ear).

## Everything on dev

1. `git fetch origin && git checkout -B <branch> origin/dev`
2. `node tools/release.cjs prepare` for the next version (14.0 to 14.1), `prepare major` for a new main version (14.1 to 15.0). It sets the numbers, lists the Rätsel he approved, checks, commits and pushes the branch. It stops when a Rätsel is not approved: tell him which. Never use `--allow-unapproved` or write an approval yourself.
3. Open a pull request to `main`. GitHub checks it in about three minutes, meanwhile run `node tools/check.cjs browser all --part=1/2`, then `--part=2/2` (allow ten minutes for each call). A suite that fails twice is a fault: repair it on dev, then begin again at 1.
4. With his go: `node tools/release.cjs publish --go "<his words>"`. It puts main and dev on this commit and waits until both are online. Do not press merge on the pull request: it closes by itself.

If dev moved on in the meantime, only main is published; then do the last step below as well.

## Only some fixes

For a fault that cannot wait while dev holds unfinished work.

1. The fix goes on dev first, always. What exists only on main is lost at step 4.
2. `git checkout -B <branch> origin/main`, bring over the source changes (`git cherry-pick -n`), but none of the generated files: `sw.js`, version numbers, `puzzle-implementation.js`, the catalogue. If a Rätsel changed, its approvals must be carried across as on dev (`tools/puzzle-bridge.cjs`). Commit.
3. `node tools/release.cjs prepare fixes`, then steps 3 and 4 above.
4. `git checkout -B <other branch> origin/dev`, `node tools/release.cjs into-dev`, pull request to dev, merge when green.

## Afterwards

- Tell Andreas in one line that it is online and what the children will notice. The iPad takes it at its next quiet moment; **App → Nach Updates suchen** in the parents' area does it at once.
- Note version, date and his words in the project memory, one line.
- Not online after nine minutes: look at the last run of **Publish site** and start it once more by hand (`workflow_dispatch`).
- Taking a version back is a new release with the older content, never a forced push: installed copies only go forward.

Why it is built this way: [channels](../../../docs/CHANNELS.md).
