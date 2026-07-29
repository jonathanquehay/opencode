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
- `index.ts` — Root entrypoint, imports and runs `main()` from `src/index.ts`
- `src/index.ts` — Entrypoint with CLI menu loop
- `src/actions/` — User-action handlers (getWeather, addCity, removeCity, setDefaultCity, listCities)
- `src/presentation/` — Terminal UI (menu, output, input)
- `src/storage/` — Config/settings persistence (settingsStorage, citiesStorage)
- `src/types/` — Shared type definitions (City, Weather, MenuOption)
- `src/api/` — OpenMeteo integrations (geocoding, weather)
- `src/utils/` — Helpers (constants, format, colors)

## Conventions
- README is in Spanish, UI strings should be in Spanish
- City names, menu labels, and user-facing text follow Spanish locale

## Config quirks
- `tsconfig.json` has `"noUncheckedIndexedAccess": true` — accessing arrays/dicts returns `T | undefined`
- `"types": ["bun"]` — Bun globals are available without imports