<div align="center">

# SaaS Forge

### Source repo and shipped starter for a full-stack SaaS boilerplate

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/anoopkarnik/saas-forge)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node Version](https://img.shields.io/badge/node-%3E%3D20-brightgreen)](https://nodejs.org)
[![pnpm](https://img.shields.io/badge/pnpm-10.4.1-orange.svg)](https://pnpm.io)

[What Ships Today](#-what-ships-today) •
[Choose Your Path](#-choose-your-path) •
[Quick Start](#-quick-start) •
[Environment](#-environment) •
[Commands](#-commands)

</div>

SaaS Forge is a `pnpm` + `Turborepo` monorepo. This repository is the source of truth for the web app, desktop app, mobile app, shared auth/database/UI packages, and the scaffold/download flow. The shipped starter lives at `templates/saas-boilerplate` and is kept in lockstep with the shared SaaS code.

This README documents what is shipped today. It intentionally focuses on the live source repo and the released SaaS starter template. Other directories inside `templates/` are not documented here because they are not part of the released template workflow yet.

## ✨ What Ships Today

- **Web app**: Next.js 15 app with auth flows, landing pages, Postgres-backed documentation, legal pages, admin CMS, user management, uploads, payment webhooks, and the SaaS scaffold/download API.
- **Desktop app**: Electron app with auth, documentation viewer, support surfaces, admin user management, and CMS screens.
- **Mobile app**: Expo app with auth, documentation viewer, settings, support flows, and admin screens.
- **Shared platform modules**: Better Auth, tRPC, Prisma/Postgres, React Email/Resend, shared UI components, Blob/R2 storage, BetterStack logging, Google Analytics, and Upstash rate limiting.
- **Starter template workflow**: `templates/saas-boilerplate`, `template-overrides/saas-boilerplate`, and the clean staged copy at `.generated/saas-boilerplate`.

## 🧭 Choose Your Path

### Use the full source repo

Choose this if you want the scaffold/download system, all three apps, and the shared packages.

### Guide a saved project from setup to production

Open a project’s Launchpad for an immediate, curated checklist for **Run locally → Build your MVP → Launch → Operate**, filtered by its saved modules, providers, platforms and deployment choice. The checklist needs no AI request, interview, generation wait or draft acceptance. Small steps explain where to go, the settings and file paths involved, expected results and common fixes, with visible documentation links. Earlier applicable completed work is retained separately; new steps are never automatically marked complete. Markdown exports and downloaded `SETUP.md` use the same curated walkthrough.

**Ask for help** is optional AI assistance for explaining or troubleshooting the selected task. It never edits the guide or marks progress complete. Opening, navigating and downloading the guide do not start AI jobs.

Optional task help uses the existing signed Python backend and web-managed AI jobs. Set server-only `NVIDIA_API_KEY` and optionally `NVIDIA_LAUNCHPAD_MODEL` in `apps/backend/.env`; the default is `nvidia:nvidia/nemotron-3-ultra-550b-a55b`, using `https://integrate.api.nvidia.com/v1`. When `OPENROUTER_API_KEY` is configured, NVIDIA failures automatically use `google/gemini-3.1-flash-lite` through OpenRouter. The fallback is paid from the configured OpenRouter account; Launchpad does not charge user credits. NVIDIA gets up to 90 seconds when fallback is available, within the shared 180-second attempt budget. Both providers share one malformed-output repair; transient failures use the existing single job retry. Limits are one active operation per project, two concurrent AI calls across the app, and 30 owner-initiated guide operations per user per UTC day. Cancellation, retry, and resumption are available. The agent only creates guidance and never executes commands, edits code, or deploys. Only selected project choices, bundled guide instructions, and bounded help messages go to the provider; keep credentials out of answers.

NVIDIA currently lists the [hosted model endpoint](https://build.nvidia.com/nvidia/nemotron-3-ultra-550b-a55b) as free, but its [API trial terms](https://assets.ngc.nvidia.com/products/api-catalog/legal/NVIDIA%20API%20Trial%20Terms%20of%20Service.pdf) restrict production use of the service and generated content. Verify entitlement before production use; matching another project’s integration does not grant it. AI-specific state uses the existing JSON column and requires no additional migration.

The source app requires the new `ProjectLaunchpad` database model to be migrated before using persistent progress. Generate that migration with the repository's normal `pnpm migrate` workflow; scaffolded starters do not include this project-management model.

### Use the shipped SaaS starter

Choose this if you want to validate or inspect the clean SaaS starter that the scaffold flow packages from `templates/saas-boilerplate`.

## 📋 Prerequisites

- **Node.js >= 20 and [pnpm](https://pnpm.io) 10.4.1** — required by the monorepo workspace.
- **Python 3.12+ and [uv](https://github.com/astral-sh/uv)** — required by `apps/backend` (FastAPI service for long-running AI workloads). Install uv with `pipx install uv` or `curl -LsSf https://astral.sh/uv/install.sh | sh`.

## 🚀 Quick Start

### Bootstrap the full repo with the CLI

```bash
npx saas-forge my-saas-app
cd my-saas-app

pnpm doctor   # fills the .env files, checks each service, offers to set up the database
pnpm dev
```

The CLI clones this repository, copies `apps/web/.env.example` to `apps/web/.env`, and installs dependencies for you.

### Clone and run the full repo manually

```bash
git clone https://github.com/anoopkarnik/saas-forge.git
cd saas-forge
pnpm install

# Linux only: if Electron fails to start because the binary was skipped
node node_modules/.pnpm/electron@<version>/node_modules/electron/install.js

pnpm doctor
pnpm dev
```

`pnpm doctor` asks for each missing value, generates secrets, checks every configured service with a live call, and writes `apps/web/.env`, `packages/database/.env` and the native apps' env files. It then offers to run `pnpm generate`, `pnpm migrate` and `pnpm seed`. In CI, `pnpm doctor --check` exits non-zero when something would stop the app, and `--json` prints the same report for tooling. Secret values are never printed.

If you plan to run the native clients too, review `apps/desktop/.env.example` and `apps/mobile/.env.example` after the web env is set up.

### Validate the shipped SaaS starter locally

```bash
pnpm template:check-sync
pnpm template:prepare
pnpm template:build
```

`template:prepare` stages a clean copy of the starter into `.generated/saas-boilerplate`, installs its dependencies, and runs Prisma generate before building or testing it.

Default local URLs:

| Surface | URL | Notes |
|---|---|---|
| Web | `http://localhost:3000` | Next.js app |
| Desktop renderer | `http://localhost:5173` | Electron renderer dev server |
| Mobile web preview | `http://localhost:8081` | Expo web preview |

## ⚙️ Environment

The canonical config surface for the root repo is [`apps/web/.env.example`](apps/web/.env.example). The scaffold/download flow uses the same model to populate the starter template and the mobile/desktop env files.

Run `pnpm doctor` to fill these in, or copy them by hand:

```bash
cp apps/web/.env.example apps/web/.env

# optional: review native/client defaults too
cp apps/desktop/.env.example apps/desktop/.env
cp apps/mobile/.env.example apps/mobile/.env
cp packages/database/.env.example packages/database/.env
```

Then fill in the modules you plan to use:

```env
## PROJECT
NEXT_PUBLIC_THEME=
NEXT_PUBLIC_SAAS_NAME=
NEXT_PUBLIC_COMPANY_NAME=
NEXT_PUBLIC_URL=
NEXT_PUBLIC_THEME_TYPE="dark"

## CMS / DOCUMENTATION
NEXT_PUBLIC_CMS="postgres"

## AUTH
NEXT_PUBLIC_AUTH_FRAMEWORK="better-auth"
NEXT_PUBLIC_AUTH_EMAIL=true
NEXT_PUBLIC_AUTH_GOOGLE=false
NEXT_PUBLIC_AUTH_GITHUB=false
NEXT_PUBLIC_AUTH_LINKEDIN=false
BETTER_AUTH_SECRET=
AUTH_GITHUB_CLIENT_ID=
AUTH_GITHUB_CLIENT_SECRET=
AUTH_GOOGLE_CLIENT_ID=
AUTH_GOOGLE_CLIENT_SECRET=
AUTH_LINKEDIN_CLIENT_ID=
AUTH_LINKEDIN_CLIENT_SECRET=
RESEND_API_KEY=

## SUPPORT
NEXT_PUBLIC_SUPPORT_MAIL=
NEXT_PUBLIC_CALENDLY_BOOKING_URL=
NEXT_PUBLIC_EMAIL_CLIENT="none"

## STORAGE / DATA
NEXT_PUBLIC_IMAGE_STORAGE="vercel_blob"
BLOB_READ_WRITE_TOKEN=
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
NEXT_PUBLIC_R2_PUBLIC_URL=
DATABASE_URL=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

## OBSERVABILITY
NEXT_PUBLIC_ALLOW_RATE_LIMIT="upstash"
BETTERSTACK_TELEMETRY_SOURCE_TOKEN=
BETTERSTACK_TELEMETRY_INGESTING_HOST=
NEXT_PUBLIC_GOOGLE_ANALYTICS_MEASUREMENT_ID=

## PAYMENTS
NEXT_PUBLIC_PAYMENT_GATEWAY=
DODO_PAYMENTS_API_KEY=
DODO_PAYMENTS_WEBHOOK_KEY=
DODO_PAYMENTS_RETURN_URL=
DODO_PAYMENTS_ENVIRONMENT=
DODO_CREDITS_PRODUCT_ID=
NEXT_PUBLIC_DODO_PAYMENTS_URL=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

Also see:

- [`apps/web/.env.example`](apps/web/.env.example)
- [`apps/desktop/.env.example`](apps/desktop/.env.example)
- [`apps/mobile/.env.example`](apps/mobile/.env.example)
- [`packages/database/.env.example`](packages/database/.env.example)

## 🌍 Languages

The web app, its emails and the shared UI are translated through `packages/i18n` (English and Spanish today). There is no language prefix in URLs: a signed-in user's choice is saved on their account, visitors get a cookie, and everyone else gets their browser language or the default set in `/admin/settings` (`NEXT_PUBLIC_DEFAULT_LOCALE`).

To add a language:

1. Add its code to `LOCALES` in `packages/i18n/src/config.ts`.
2. Copy `packages/i18n/src/messages/en` to `packages/i18n/src/messages/<code>` and translate the JSON files.
3. Add the language's own name to `common.locales` in every locale.
4. Run `pnpm i18n:check`: it fails on missing keys, broken ICU syntax or placeholders that differ from English.

## 🚢 CI, Deployment, and Self-Hosting

GitHub Actions validates changes before merge. Vercel remains the default hosted deployment path: Vercel Git integration owns preview deployments, production deployments from `main`, rollback, runtime logs, and deployment protection. GitHub Actions does not need `VERCEL_TOKEN`, `VERCEL_ORG_ID`, or `VERCEL_PROJECT_ID` unless you later move to prebuilt/manual Vercel deploys.

Recommended required branch protection checks:

- `Template Sync`
- `Lint`
- `Typecheck`
- `Test`
- `Web Build`
- `Docker Web Build`

For Vercel, configure the project for `apps/web` and set preview and production environment variables separately. Required core values are `NEXT_PUBLIC_URL`, `DATABASE_URL`, and `BETTER_AUTH_SECRET`. Enable optional groups only when the matching integration is used: OAuth client IDs/secrets, `RESEND_API_KEY`, Blob/R2 storage, Upstash rate limiting, Stripe or Dodo payments, BetterStack, Google Analytics, and PageSpeed credentials.

### Coolify deployment from Git

1. Add this repository as a **Docker Compose** application on the server that runs HR Shikers. Set the branch to `main`, the base directory to `/`, and the Compose location to `/docker-compose.coolify.yml`. Load the Compose file in Coolify.
2. Assign a separate HTTPS domain to the `web` service, for example `https://forge.example.com:3000`. The `:3000` suffix tells Coolify which container port to route to. The public URL is `https://forge.example.com`. The stack builds `backend-api` from `Dockerfile.backend`, and `web` reaches it privately at `http://backend-api:8000`. Assign the public domain only to `web`. [Coolify Docker Compose documentation](https://coolify.io/docs/applications/builds/docker-compose)
3. In **Environment Variables**, set `NEXT_PUBLIC_URL` to the public URL and make it available at build time and runtime. Set the following variables as runtime only.

   - `DATABASE_URL` and `BACKEND_DATABASE_URL` point to the same PostgreSQL database with pgvector. Use a direct `postgresql://` connection for Prisma and a `postgresql+asyncpg://` connection for FastAPI. The database must be reachable from the application network, and the Prisma role must be able to apply the checked-in migrations.
   - `BETTER_AUTH_SECRET` and `BACKEND_HMAC_SECRET` are separate secrets. Generate each with `openssl rand -base64 32`. Compose supplies the HMAC secret to both application containers.
   - `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY` configure the queue used by AI jobs. Set `INNGEST_BASE_URL` when using a self-hosted Inngest server.

4. Deploy and verify `/api/healthcheck` on the public domain. The `migrate` service applies pending Prisma migrations, then `backend-api` starts and checks its database connection. `web` starts when the backend is ready. Sync `https://forge.example.com/api/inngest` with Inngest using your public domain. In **Advanced → Deployment**, choose **Deploy on push (webhooks)**. A GitHub App source supplies the push events. [Coolify GitHub Auto Deploy documentation](https://coolify.io/docs/applications/sources/github/auto-deploy)

If PostgreSQL is another Coolify resource and you use its internal hostname, enable **Connect to predefined network** for the Compose app on the database's destination. [Coolify Compose networking documentation](https://coolify.io/docs/applications/builds/docker-compose#compose-networking)

The Coolify stack defaults to the bundled CMS content. To use a database-backed CMS, seed a new database once with `pnpm seed` using its `DATABASE_URL` and the same `NEXT_PUBLIC_SAAS_NAME` as the deployment, then set `NEXT_PUBLIC_CMS=postgres`. For a previously seeded database, use its existing site name.

To enable email sign-up, set `NEXT_PUBLIC_AUTH_EMAIL=true`, `NEXT_PUBLIC_EMAIL_CLIENT=resend`, `NEXT_PUBLIC_SUPPORT_MAIL` and `RESEND_API_KEY`. Keep provider credentials runtime only. Public variables under `web.build.args` also need build-time access and a rebuild when changed.

Configure the AI providers you use in Coolify, for example `OPENAI_API_KEY` for the default RAG embedder or `NVIDIA_API_KEY` for Launchpad. The stack passes these credentials to the backend at runtime.

### Docker self-hosting

The minimum Docker runtime is the web container, Postgres, `DATABASE_URL`, `NEXT_PUBLIC_URL`, and `BETTER_AUTH_SECRET`.

```bash
pnpm docker:build:web
pnpm docker:up
```

Run production migrations as an operator step before or during rollout:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/saas_forge" pnpm --dir packages/database migrate:deploy
```

Compose includes an optional Redis service behind the `redis` profile for future/self-hosted infrastructure experiments:

```bash
docker compose --profile redis up --build
```

## 🧱 Project Layout

```text
saas-forge/
├── apps/
│   ├── web/                  # Next.js app + scaffold/download API
│   ├── backend/              # FastAPI AI service
│   ├── desktop/              # Electron app
│   └── mobile/               # Expo app
├── packages/
│   ├── auth/                 # Better Auth setup and clients
│   ├── database/             # Prisma schema, client, and seed scripts
│   ├── email/                # Resend + React Email integration
│   ├── observability/        # Logging utilities
│   └── ui/                   # Shared UI components, blocks, and helpers
├── scripts/
│   ├── cli.js                # Repo bootstrap CLI
│   ├── bump-template-version.mjs
│   │                         # Boilerplate version bump + template restage
│   ├── publish-template-branch.mjs
│   │                         # Publish template branch and version tag
│   └── sync-template.mjs     # Root-to-template sync tool
├── templates/
│   └── saas-boilerplate/     # Shipped SaaS starter source
├── template-overrides/
│   └── saas-boilerplate/     # Intentional starter-only differences
└── .generated/
    └── saas-boilerplate/     # Clean staged starter used for validation/builds
```

Selectable backend modules have dedicated workspace packages, with visual components grouped by module inside `packages/ui`. See the [package ownership guide](packages/README.md) for module locations, app adapters, optional integrations and scaffold removal rules.

Only `templates/saas-boilerplate` is part of the released template workflow today. Other directories inside `templates/` are not documented here because they are not user-ready.

## 🧪 Commands

### Root workspace

| Task | Command |
|---|---|
| Start all apps | `pnpm dev` |
| Build all workspaces | `pnpm build` |
| Lint all workspaces | `pnpm lint` |
| Typecheck all TypeScript workspaces | `pnpm typecheck` |
| Run all tests | `pnpm test` |
| Run coverage | `pnpm test:coverage` |
| Build web Docker image | `pnpm docker:build:web` |
| Start Docker web + Postgres | `pnpm docker:up` |
| Format Markdown/TS/TSX | `pnpm format` |

### Single app or package checks

| Task | Command |
|---|---|
| Web dev | `pnpm --dir apps/web dev` |
| Web build | `pnpm --dir apps/web build` |
| Web typecheck | `pnpm --dir apps/web typecheck` |
| Mobile dev | `pnpm --dir apps/mobile dev` |
| Desktop dev | `pnpm --dir apps/desktop dev` |
| Desktop install (Linux) | `pnpm desktop:install:linux` |
| Desktop publish (Linux/Edge) | `pnpm desktop:publish:linux:edge` |

### Database

| Task | Command |
|---|---|
| Generate Prisma client | `pnpm generate` |
| Check env and services | `pnpm doctor --check` |
| Run local migrations | `pnpm migrate` |
| Deploy production migrations | `pnpm --dir packages/database migrate:deploy` |
| Seed database | `pnpm seed` |
| Reset database | `pnpm reset` |

### Starter template workflow

| Task | Command |
|---|---|
| Sync template from root | `pnpm template:sync` |
| Check template drift | `pnpm template:check-sync` |
| Stage clean starter copy | `pnpm template:stage` |
| Bump versions across workspace | `pnpm version:bump <semver>` |
| Stage + install + Prisma generate | `pnpm template:prepare` |
| Build staged starter | `pnpm template:build` |
| Test staged starter | `pnpm template:test` |
| Starter coverage | `pnpm template:test:coverage` |
| Publish template branch + tag | `pnpm template:publish --version <semver>` |

### Notes on template sync

- `templates/saas-boilerplate` is the managed starter source.
- `.generated/saas-boilerplate` is the clean staged copy used for template validation and root build tracing.
- `pnpm build` stages the starter first because `/api/scaffold` packages the clean staged copy.
- `pnpm template:check-sync` fails if generated artifacts such as `node_modules`, `.next`, `.turbo`, `coverage`, `dist`, or `build` are present inside the managed template tree.

### Push a new boilerplate version to GitHub

When you want to release a new starter version such as `1.0.1`, use this flow:

1. Bump the versions across the workspace and restage the managed template:

```bash
pnpm version:bump 1.0.1
```

2. Verify the template is synced cleanly before pushing:

```bash
pnpm template:check-sync
```

If you changed template-managed files manually and did not use `pnpm version:bump`, run:

```bash
pnpm template:stage
pnpm template:check-sync
```

3. Review the changed files:

```bash
git status
git diff
```

4. Commit the version bump on `main` and push it:

```bash
git add package.json template-sync.manifest.json template-overrides/saas-boilerplate/package.json templates/saas-boilerplate .generated/saas-boilerplate scripts/bump-version.mjs README.md
git commit -m "chore: release boilerplate v1.0.1"
git push origin main
```

5. Publish the template branch and tag:

```bash
pnpm template:publish --version 1.0.1
```

This publishes:

- Branch: `template/saas-boilerplate`
- Tag: `template/v1.0.1`
- Version file inside the starter: `.boilerplate-version`

Use this to preview the version bump without editing files:

```bash
pnpm version:bump --dry-run 1.0.1
```

Use this to publish the template branch locally without pushing:

```bash
pnpm template:publish --version 1.0.1 --no-push
```

## 🤝 Contributing and Docs

- [Contributing guide](docs/CONTRIBUTING.md)
- [Security policy](docs/SECURITY.md)
- [Changelog](docs/CHANGELOG.md)

If you change shared SaaS behavior, make the change in the root repo first and then propagate it with `pnpm template:sync`.

## 💬 Support

- Email: [support@saasforge.cc](mailto:support@saasforge.cc)
- Issues: [GitHub Issues](https://github.com/anoopkarnik/saas-forge/issues)
- Discussions: [GitHub Discussions](https://github.com/anoopkarnik/saas-forge/discussions)
- Repository: [github.com/anoopkarnik/saas-forge](https://github.com/anoopkarnik/saas-forge)

## 📝 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
