# Sumimasen

住みません (Sumimasen) is a top-down pixel-art puzzle RPG for Japanese learners. You just moved to a
small Japanese town, and you solve problems for its people by walking up to them and speaking
Japanese out loud. Gemini 4 Live voices every NPC, and NPCs do not understand English. The game
engine decides what an NPC may reveal or hand over, so you can charm an NPC but cannot talk the
answer out of one.

The name is a pun. すみません ("excuse me", "sorry") is the word a newcomer says to everyone, and
住みません reads as "I don't live here".

The game is in design. The code is still the starter it grew from: an Effect and Effect UI app on
Cloudflare Workers with Alchemy. The first milestone is a voice spike: one NPC, voiced live, that
follows the game's rules ([Scope and roadmap](docs/design/14-scope-and-roadmap.md)).

## Design

- [Game design document](docs/design/index.md): the pillars, conversations, proximity voice,
  Scenarios and the generator, puzzles, Levels, art, audio, technology, tuning, and Chapter 1.
- [CONTEXT.md](CONTEXT.md): the game vocabulary. Code, UI copy, and the design use these words.
- [Gemini Live research](docs/research/gemini-live.md): what the Live API supports, with sources.

The planned stack is Ritmo for the simulation, PixiJS for rendering, Effect for everything else, and
Gemini 4 Live for NPC voices, with ephemeral tokens from the API Worker so the browser talks to Gemini
directly. Single player comes first. Co-op comes later with lockstep netcode
([Technology](docs/design/11-technology.md)).

## Apps and packages

- `apps/web` — Effect UI application, website Worker, and static assets.
- `apps/backend` — Effect RPC handlers, the API Worker entry, and the platform adapters.
- `packages/rpc` — the wire contract: RPC groups, schemas, declared errors, and the API path prefix.
- `packages/counter` — the example Domain model: aggregate, command, view, its `CountersApi`, and its stories.
- `apps/counter` — the Counter Worker, which hosts the model on Durable Objects.

## Get started

Requirements: Node.js 26 or newer and pnpm 12.

```sh
pnpm install
pnpm dev
```

The Alchemy stack creates the website, API, and Counter Workers.

## Rename the starter

The package scope and stack name are still the starter's. Run the rename script once, before the
first feature:

```sh
pnpm rename sumimasen
pnpm install
```

It updates the package scope, the Alchemy stack name, page titles, the favicon
label, and the test URL. It skips `pnpm-lock.yaml`; the
install refreshes it.

## Environment

Copy `.env.example` to `.env`. Sentry is optional: without a DSN the browser and
both Workers keep the SDK off. The source-map upload also needs
`SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, and `SENTRY_PROJECT`.

The rate limit is declared in `alchemy.run.ts`. Change its `namespaceId` to a
value that is unique in your Cloudflare account.

## Orbs

The repository ships two executable scripts for Amp orbs. `.agents/setup`
installs the pinned Node.js and pnpm versions if they are missing, copies
`.env.example` to `.env` without overwriting an existing file, installs the
workspace dependencies, and clones the Effect source into `.repos/effect` as a
read-only reference (`pnpm vendor:effect`). `.agents/resume` repairs the Git
hooks and a missing `.env` after an orb wakes. It does not reinstall
dependencies. `amp orb services ensure` starts `pnpm dev` and prints the website
portal URL.

## Verify a change

```sh
pnpm check
pnpm guard
pnpm typecheck
pnpm test
pnpm build
pnpm test:stack
```

`pnpm check` formats and lints through Vite+. `pnpm guard` runs the boundary rules and the workflow and dependency policy. `pnpm test:stack` deploys the stack to local workerd and needs no Cloudflare account. The other scripts run through Turbo. Pre-commit runs `pnpm check`, and pre-push runs the typecheck and the tests.

## Deploy

`pnpm deploy` deploys the default stack to Cloudflare with the `prod` stage. Read
[Deploy](docs/deploy.md) for the token, state store, custom domain, and the manual
CI workflow.

The API Worker has no `workers.dev` URL. The website reaches it through its service binding, so the RPC endpoint has one public origin. Remove `workersDev: false` in `alchemy.run.ts` when the API needs its own URL or custom domain.

## Engineering notes

- Read [Architecture](docs/architecture.md) for app, backend, and RPC boundaries.
- Read [Tooling](docs/tooling.md) for Vite+, Turbo, `tsrs`, and Oxfmt/Oxlint responsibilities.
- Read [Guardrails](docs/guardrails.md) for the rules and the checks that enforce them.
- Read [Adding a feature](docs/extending.md) for the path from contract to handler to UI.
- Read [Recipes](docs/recipes.md) for a D1-backed store and a new binding.
- Read [Production](docs/production.md) for headers, rate limits, error reporting, and launch checks.
- Read [Deploy](docs/deploy.md) for the first deploy and the manual CI workflow.
- Read [Removing a part](docs/removing.md) to drop Sentry, the rate limit, or the example model.

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).
