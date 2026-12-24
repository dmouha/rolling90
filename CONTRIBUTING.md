# Contributing

- Run `npm test && npm run typecheck` before a pull request.
- `src/lib/core.ts` is the source of truth for the 90/180 calculation. Any change there needs a test.
- Every visible sentence lives in `src/lib/strings.ts`, one row per sentence with all seven languages.
- No ads, accounts, analytics or servers. No secrets in the repository.

## Translations

Turkish, Russian, Ukrainian, Spanish, Brazilian Portuguese and Arabic have **not yet been reviewed by native speakers**. Corrections are very welcome, especially for:

- `trip.*`, `err.*`, `plan.*`: entry, exit and overstay wording
- `record.note`, `how.*`: the legal caveats
- `PLURALS`: the forms for Russian, Ukrainian and Arabic
- the Arabic right-to-left layout and PDF
