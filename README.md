# WALILIENS

Full-stack agency website for WALILIENS, with a cinematic public experience and a protected administration area for contact inquiries and portfolio projects.

**Live website:** [waliliens.vercel.app](https://waliliens.vercel.app)

## Stack

- React 19 and Vite
- Cloudflare Workers and D1
- Tailwind CSS
- Cloudflare Turnstile
- Resend email notifications
- Signed, expiring admin sessions with CSRF protection

## Requirements

- Node.js 22 or newer
- Corepack
- A Cloudflare account
- A Cloudflare Turnstile widget
- A Resend account with a verified sending domain

## Installation

```bash
corepack enable
corepack pnpm install --frozen-lockfile
```

Create the local configuration files:

```bash
cp .env.example .env
cp .dev.vars.example .dev.vars
```

Use `.env` only for public Vite settings and `.dev.vars` for local Worker values and secrets. Never commit either file.

Public build-time variable:

- `VITE_TURNSTILE_SITE_KEY`

Worker variables:

- `ENVIRONMENT`: `development` locally or `production` in production
- `DEV_DISABLE_TURNSTILE`: local-only Turnstile bypass
- `SITE_URL`: canonical production URL
- `CONTACT_TO_EMAIL`: internal notification recipient
- `CONTACT_FROM_EMAIL`: verified Resend sender

Worker secrets:

- `TURNSTILE_SECRET_KEY`
- `RESEND_API_KEY`
- `ADMIN_PASSWORD_HASH`
- `ADMIN_SESSION_SECRET`
- `RATE_LIMIT_SALT`

## Local development

```bash
corepack pnpm dev
```

The public site is available at `/` and the protected dashboard at `/admin`.

Generate the admin password hash without saving the raw password in source:

```powershell
$env:ADMIN_PASSWORD = Read-Host "Admin password"
corepack pnpm admin:hash-password
Remove-Item Env:ADMIN_PASSWORD
```

## Database

Create a D1 database:

```bash
corepack pnpm wrangler d1 create waliliens-d1
```

Copy the returned database ID into `wrangler.jsonc`, then apply the migrations:

```bash
corepack pnpm db:migrate:local
corepack pnpm wrangler d1 migrations apply DB --remote --config wrangler.jsonc
```

## Quality checks

```bash
corepack pnpm check
corepack pnpm test
corepack pnpm build
```

## Deployment

Configure the Worker variables and secrets in Cloudflare, replace the placeholder D1 database ID in `wrangler.jsonc`, then run:

```bash
corepack pnpm deploy
```

## License

MIT
