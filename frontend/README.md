# MiniShop Frontend

Frontend for the MiniShop study case — Next.js 16 (App Router) + React 19 +
TypeScript strict, Tailwind CSS v4 + shadcn component set. Talks to the MiniShop
backend (Laravel REST API, `../backend/`) over HTTP.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. When the API integration lands (task F-01), copy
[`.env.example`](./.env.example) to `.env.local` and set `NEXT_PUBLIC_API_URL`.

## Common commands

```bash
npm run dev            # development server
npm run build          # production build
npm run lint           # ESLint
npx tsc --noEmit       # typecheck
npm test               # unit/component tests
```

## Routes

| Route              | Description                                      |
| ------------------ | ------------------------------------------------ |
| `/`                | Landing page (hero + feature highlights)         |
| `/catalog`         | Product catalog (search, filter, pagination)     |
| `/product/[id]`    | Product detail                                   |
| `/cart`            | Shopping cart                                    |
| `/checkout/success`| Order confirmation                               |
| `/admin/products`  | Admin: product management                        |
| `/admin/orders`    | Admin: order monitoring                          |
| `/admin/login`     | Admin login                                      |

## Theming

Light/dark theme toggle (2-state, no "system" option in the UI). Default
follows `prefers-color-scheme` on first visit; a manual toggle persists to
`localStorage` key `minishop_theme` and overrides the system preference.
Implemented manually (no theme package): an inline anti-FOUC script in the
root layout applies the `.dark` class before paint, and a small provider in
`components/theme-provider.tsx` drives the state via `useSyncExternalStore`.

## Documentation map

The `docs/` folder ships from the upstream boilerplate and describes its
conventions (architecture rules, design system, how-to guides). Project-specific
requirements and the API contract live in the monorepo root `docs/`
(`architecture.md`, `api-contract.md`, `task-breakdown.md`).

A dedicated project README will be written in the documentation phase (D-01);
this file is intentionally minimal.
