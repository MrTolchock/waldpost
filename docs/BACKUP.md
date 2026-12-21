# Sicherung — keeping the child's progress

All progress lives in the browser storage of one device **and one web address**. It is lost when website data is deleted, on a new device, and when the game moves to another address.

## Backup file

**Einstellungen → Sicherung** saves one JSON file (`waldpost-sicherung-<date>.json`; on a tablet through the share sheet, for example «In Dateien sichern») and loads it again. Code: `js/core/backup.js`.

- **In the file:** letter journey, Rätsel rounds and memory, ratings, play log, settings and the child's name. It contains personal learning data: keep it private.
- **Never in the file:** the GitHub sign-in, the Rätsel-Prüfung (own ledger), the guest's game.
- **Loading** replaces the progress completely after a confirmation, or changes nothing if a write fails. It is applied at the next start before other scripts read the storage.
- The child's file can be loaded in the development copy (own save, the child's stays untouched); a development file is refused in the children's version.
- A new storage key that belongs to the child's progress must be added to `SAVES` in `js/core/backup.js`.

Automatic copies to a private GitHub repository are planned; see [the move checklist](HOSTING-MOVE.md).
