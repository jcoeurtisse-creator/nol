# Nod chat backend

This backend serves Nod Web using the existing Nody application runtime,
database, model settings, and message pipeline. It keeps the existing model
configuration routes and UI. Browser and isolated workspace containers,
Telegram, heartbeat, desktop mode, memory learning, and procedure curation are
disabled for this chat and WhatsApp test runtime. Ordinary conversation remains
available when the workspace is disabled; file and shell tasks that require it
are unavailable.

## Run

Copy `.env.example` to `.env` for backend-specific settings, then install
dependencies and start the backend. Settings from Nod's root `.env`, including
`DATABASE_URL`, are used when they are not set in the backend `.env`. Model
connections continue to use the existing settings page and encrypted storage.

```sh
npm install
npm start
```

For development, use `npm run dev`. The service listens on `127.0.0.1:4311` by
default; `NOD_HOST` and `PORT` can override this, but this backend version only
permits loopback hosts. By default, it uses Nod's existing `.local` data
directory and the configured database. If Nod uses a custom data directory, set
`NOD_DATA_ROOT` to its absolute path in this backend's `.env`. Settings from
Nod's root `.env` are loaded when absent from the backend environment file.
Relative `NOD_DATA_ROOT` values are resolved from Nod's project root.
`PORT` or `NOD_HOST` in Nod's `.env` do not override the backend's loopback
address on port 4311; use `BACKEND_PORT` or `BACKEND_HOST` for backend-specific
overrides. App OAuth callbacks use the exact frontend origin configured by
`NOD_CALLBACK_ORIGIN`, derived from Codespaces port-forwarding environment
values, or defaulted to `http://127.0.0.1:5173`. The backend sets its internal
`NOD_PUBLIC_URL` for this origin and uses Nod's local access key as the access
token when a forwarded HTTPS origin needs one. If you set a custom
`NOD_CALLBACK_ORIGIN` outside Codespaces, make it available to both the backend
and Vite process.

Run `nod-web` with `NOD_BACKEND_URL=http://127.0.0.1:4311`. Its Vite development
proxy forwards API requests to this backend and sets the internal `Origin`
and `Host` headers to that exact frontend origin, as required by Nod's origin
checks. The browser-facing origin remains protected by Nod's access cookie. Do
not set `NOD_WEB_ORIGIN` for this proxied setup.

For a VS Code or Codespaces forwarded port, the browser still uses the
forwarded HTTPS origin while Vite proxies requests to the local backend. OAuth
providers must allow the exact callback URI
`<NOD_CALLBACK_ORIGIN>/api/apps/callback`. Do not expose port 4311 directly or
use wildcard origins.

`GET /api/health` reports backend health and requires the same access cookie as
other API routes. The access-token exchange and privacy notice are public.

For linked WhatsApp testing, set `WHATSAPP_MODE=linked`,
`WHATSAPP_ENABLED=true`, and `WHATSAPP_POLICY_CONFIRMED=true`. Additional
authorized senders can be listed in `WHATSAPP_ALLOWED_NUMBERS` as comma-separated
international phone digits. When channel settings are managed by Nod instead,
additional people can be approved one at a time through the WhatsApp pairing
flow. Private chats keep their WhatsApp chat ID as the thread ID. Group
messages are accepted only from an authorized sender when they mention the bot
or reply to one of its messages.

This backend runs in chat-only workspace mode: ordinary conversation and
available connected tools work without Docker. File and shell tasks that need
an isolated workspace are unavailable in this configuration. The agent receives
an explicit capability notice instead of failing to open the chat turn.

## Check

```sh
npm test
npm run typecheck
```
