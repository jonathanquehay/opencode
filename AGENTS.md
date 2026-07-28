# AGENTS.md — 02-demos (Weather CLI)

## Stack
- **Runtime:** Bun 1.3.14 (not Node.js)
- **Language:** TypeScript with `verbatimModuleSyntax: true` (use `import type` for type-only imports)
- **Package manager:** Bun (bun.lock present)
- **Module system:** ESM (`"type": "module"`, `"module": "Preserve"`)

## Commands
- Run: `bun run index.ts`
- No build step — `noEmit: true`, Bun runs TS directly
- No test/lint/typecheck scripts or frameworks installed

## Project structure
- Single entrypoint: `index.ts` (only `.ts` file)
- CLI app using OpenMeteo APIs (geocoding + forecast)

## Conventions
- README is in Spanish, UI strings should be in Spanish
- City names, menu labels, and user-facing text follow Spanish locale

## Config quirks
- `tsconfig.json` has `"noUncheckedIndexedAccess": true` — accessing arrays/dicts returns `T | undefined`
- `"types": ["bun"]` — Bun globals are available without imports