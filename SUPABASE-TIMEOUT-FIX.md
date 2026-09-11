# Kalaa v11 Supabase reliability patch

This build keeps SQLite as an immediate local mirror/cache and synchronizes changes to Supabase in the background. This prevents a slow/unavailable Supabase REST request from blocking login, cart, checkout, messaging, and other user actions.

## Important
- The Supabase records table uses the composite primary key `(collection_name, id)`, so record upserts use `on_conflict=collection_name,id`.
- Do not change that to `on_conflict=id` unless the database schema is changed to make `id` globally unique.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-side only.
- Run `supabase-schema.sql` once in Supabase SQL Editor.
- Configure the variables in `.env` locally and in Render's environment settings.

## Behavior during a temporary Supabase outage
- User writes are saved immediately to the local SQLite mirror.
- Supabase synchronization retries in the background.
- Reads use a short in-memory cache and fall back to the local SQLite mirror when the remote API is unavailable.
- Sessions are created locally first and synchronized remotely in the background.

This is designed to prevent long UI request timeouts while retaining Supabase as the production persistence target. For a multi-instance production deployment, Supabase/Postgres remains the source of truth and the app should be deployed as a single service unless a shared-cache strategy is added.


## v11.1 hardening applied
- Removed all blocking `spawnSync`/curl Supabase database calls from the server.
- Startup seed checks now use SQLite only; remote bootstrap remains asynchronous.
- Password/session cleanup writes to SQLite first and performs Supabase cleanup in the background.
- Background record synchronization now uses bounded retry with exponential backoff (3 attempts) without delaying user requests.
- The normal request path continues to read/write the local SQLite mirror and enqueue remote synchronization.
