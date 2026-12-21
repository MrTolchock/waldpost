# Moving to a private repository with Cloudflare Pages — checklist

Planned by the owner on 21 Dec 2026, no date. Nothing here is active yet. Check current plan limits before starting.

**Why the order matters:** progress is tied to the web address, so the new address starts with an empty game. GitHub Free offers Pages for public repositories only, so do not rely on the old address after making the repository private.

1. **Sicherung** on every device at the old address (Einstellungen → Sicherung → Sicherung speichern). The children's version must first be released with this function.
2. Create a Cloudflare account and a Pages project by *direct upload*. Keep one site with the development copy at `…/dev/`: «Wer spielt?», the way back and the update check use that relative path.
3. Add a second publish step to `.github/workflows/pages.yml` that uploads the assembled `site/` folder to Cloudflare (API token and account ID as repository secrets, token limited to Pages). Run both addresses side by side.
4. Open the new address, load the Sicherung, check Lernstand and Briefreise, and put the new icon on the home screen. Optional: a custom domain, so a later move keeps the address and the progress.
5. Prepare the code for a private repository:
   - `js/friends/review-repository.js` reads approvals from `raw.githubusercontent.com` without a sign-in; use the reviewer's sign-in through the GitHub API instead. Without it the development copy has no released Rätsel. The children's version uses only `js/friends/released.js`.
   - `pages.yml` clones `dev` without a sign-in; use `actions/checkout` for it.
   - GitHub Actions minutes are limited in private repositories (2,000 a month on GitHub Free). Avoid checking the same commit on both the work branch and `dev`.
6. Make the repository private, push once to `dev`, and check that the new address updates and the Rätsel-Prüfung still loads and saves.
7. Remove the GitHub Pages step and the old home-screen icon.
