# Takka 2.0 · وادي الفوانيس
An Arabic-first offline learning adventure. Follow Mowja through the Crystal Bridge, Lantern Library and Sky Garden. The first region has 15 foundational skills across five domains. This draft awaits educator, pronunciation, child and physical Android review.

## Play and verify
Use Node 24. From the repository root run `npm ci --prefix game`, then `npm run dev`. For offline use run `npm run build` and `npm run preview`. Open the preview once while online and wait for the offline-ready indicator before disconnecting.

Run `npm run check` for typechecking, unit tests and curriculum validation. From game run `npx playwright install chromium`, then `node tools/journey.mjs --screenshots` after building. Set TAKKA_CHROMIUM to use a local Chromium executable.

Read [the full directive](docs/TAKKA2_MASTER.md), [implementation status](docs/IMPLEMENTATION_STATUS.md), [quality gates](docs/QUALITY_GATES.md), and [migration instructions](docs/ARCHITECTURE.md). Historical source is preserved under التطبيق and historical plans under docs/legacy.
