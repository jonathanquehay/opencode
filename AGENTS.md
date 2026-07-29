# AGENTS.md — 02-demos (Weather CLI)

## Stack
- **Runtime:** Bun 1.3.14 (not Node.js)
- **Language:** TypeScript with `verbatimModuleSyntax: true` (use `import type` for type-only imports)
- **Package manager:** Bun (bun.lock present)
- **Module system:** ESM (`"type": "module"`, `"module": "Preserve"`)

## Commands
- Run: `bun run index.ts`
- Test: `bun test`
- Compile: `bun build index.ts --compile --outfile weather-cli.exe`
- No build step — `noEmit: true`, Bun runs TS directly

## Dependencies
- `picocolors` — ANSI colors for terminal UI

## Project structure
- `index.ts` — Entrypoint with full CLI menu loop
- `src/config.ts` — Config loading/saving to `~/.config/weather-cli/config.json`
- `src/api.ts` — OpenMeteo geocoding + forecast API calls
- `src/ui.ts` — Terminal UI with colors and loading indicators

## Conventions
- README is in Spanish, UI strings should be in Spanish
- City names, menu labels, and user-facing text follow Spanish locale

## Config quirks
- `tsconfig.json` has `"noUncheckedIndexedAccess": true` — accessing arrays/dicts returns `T | undefined`
- `"types": ["bun"]` — Bun globals are available without imports