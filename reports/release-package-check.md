# Prize2Pride release package check

- Archive: `artifacts/prize2pride-source.zip` (ZIP paths rooted at `prize2pride/`)
- Exact ZIP size: 4,870,160 bytes
- SHA-256: `56ad1cbfab887879b4fb14b341a76d4d1c8a75485854342c03c31db1b315fe7c`
- Files: 118
- Integrity: ZIP members read successfully with CRC validation; membership matches the tracked-file inventory after exclusions.
- Secret scan: no recognizable real-secret patterns found in tracked inputs or archived members. Scanned for private-key blocks, common cloud/source-control/payment tokens, bearer tokens, and long credential assignments; placeholder examples were not counted as findings. The included web-build ZIP was checked member-by-member as well.
- Exclusions verified: Git metadata/history, `node_modules`, `dist`, `server/dist`, actual env files, `*.tsbuildinfo`, student progress/private backup paths, and `reports/delivery-manifest.json`.
- Included requested materials: `package-lock.json`, tracked client/server/shared/scripts/tests/skills, config/docs, `.env.example`, teacher binaries, knowledge/offline HTML, web-build ZIP, and tracked reports.
- Notes: `reports/coverage.json` was already modified in the working tree when packaging began and its current tracked-file contents were included. `reports/delivery-manifest.json` was untracked and intentionally omitted as requested. No source, Git refs, remotes, build outputs, or services were changed.

Working-tree status at check time:

```text
M reports/coverage.json
?? reports/delivery-manifest.json
```
