# कला हाट — artisan marketplace

कला हाट is an SIH marketplace for small artisan communities. Buyers can discover and buy handmade products. Sellers can create, edit, approve, and manage products. Admins can monitor the whole platform.

## What is included

- Separate buyer, seller, and admin permissions.
- Secure signup and login with scrypt password hashes and expiring server-side sessions.
- Email format and existing-account checks, strong-password validation, role switching, profile editing, addresses, and profile pictures.
- Product details, translated titles/descriptions, seller contact details, stock validation, and admin approval.
- Product image galleries, variants, similar/recent products, wishlists, product reviews, seller profiles, and wholesale requests.
- Buyer cart, payment-intent step, order confirmation, cancellation, stock restoration, payment refund state, shipment tracking number, and order history.
- Shipping methods with charges and delivery estimates, saved addresses, return/refund requests, disputes/complaints, buyer-seller order messages, notifications, seller analytics, and admin audit history.
- Checkout payment interface with credit/debit card, UPI, and cash-on-delivery choices. Card and UPI are safe demo transactions until a real payment provider is connected.
- Forgot/reset password, change password, seller verification, product/report/review moderation, and admin platform monitoring.
- SQLite database with transactions instead of JSON files. JSON files are imported only once as a migration source.
- Responsive buyer, seller, and admin pages with a public language picker and Indian regional languages.

## Run locally

Requires Node.js 22 or newer because the app uses the built-in `node:sqlite` module.

```bash
npm install
npm start
```

Open the URL printed in the terminal. The default is `http://127.0.0.1:3000`; during local development, the server automatically selects the next free port if that port is busy.

Use `npm start` or `npm run dev`. Running bare `npm run` only lists the available scripts because that is standard npm behavior.

For local demo data, leave `DEMO_MODE=true`. Demo sign-ins are:

- Seller: `meera@kalaa.demo` / `demo`
- Buyer: `ananya@kalaa.demo` / `demo`
- Admin: `7668nazim@gmail.com` / `7668491174` in demo mode, or use your environment values in production.

The demo passwords are scrypt hashes, not plaintext. New accounts are hashed before they are saved. Production admin secrets are read from environment variables and are never stored in the database.

## Deployment

The server is a normal Node web service. Use the included `render.yaml` or any host that runs `npm install` and `npm start`. Set `DEMO_MODE=false` in a real environment and keep all secrets in the host's secret manager.

Free hosts can have temporary filesystems. This version therefore uses Supabase Storage for production product/profile/review images. **The app database is still SQLite/JSON-backed and is not a production-grade persistent database on a free Render instance.** For a real multi-user deployment, migrate the repository data to managed PostgreSQL (Supabase/Neon/etc.) or use a paid Render persistent disk. Do not treat local SQLite on Render Free as durable storage.

## Provider configuration

The app works locally with clearly labelled demo adapters. Real provider accounts are required for production:

- `PAYMENT_PROVIDER=demo` uses a recorded demo payment. For a real payment service, set `PAYMENT_PROVIDER` to your provider and configure `PAYMENT_API_URL`, `PAYMENT_API_TOKEN`, and `PAYMENT_REFUND_URL`. The endpoint must accept the JSON payment request and return `{ "id": "...", "status": "paid" }` or a pending status supported by your checkout integration.
- `SHIPPING_PROVIDER=demo` creates a local tracking number. For a courier/ONDC adapter, configure `SHIPPING_PROVIDER`, `SHIPPING_API_URL`, and `SHIPPING_API_TOKEN`. The endpoint must return a tracking number.
- **Production images:** configure Supabase Storage with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET` (recommended). The bucket should be public so product image URLs can be rendered directly. The server uploads bytes to Supabase and stores only the public URL in the listing.
- `IMAGE_STORAGE_URL` remains supported as a custom upload adapter. It receives `{ "dataUrl": "...", "prefix": "profile|product|review" }` and must return `{ "url": "https://..." }`.
- Without either storage configuration, images use `data/uploads` only for local development. Production deliberately refuses to publish an image instead of silently storing it on Render's ephemeral filesystem.
- `EMAIL_API_URL` and `EMAIL_API_TOKEN` can connect password-reset notifications to an email provider. In demo mode, the reset flow returns a temporary token for testing.
- `ADMIN_PASSWORD_HASH` is preferred over `ADMIN_PASSWORD`. Generate a scrypt value with the same hashing parameters before production. Never commit `.env`.

## Main files

```text
server.js          Native Node HTTP API, SQLite repository, sessions, and provider adapters
public/index.html  App shell and font loading
public/app.js      Buyer, seller, admin, language, and workflow UI
public/styles.css  Responsive visual system
data/              Runtime SQLite database and local upload fallback
.env.example       Configuration template
render.yaml        Render service configuration
```

## Important production notes

The email endpoint checks syntax and whether an account exists. It does not prove mailbox ownership; connect an OTP provider before using it for sensitive accounts. The payment and shipping integrations are adapter contracts because provider credentials and business accounts are not part of this repository. The heuristic image/category/price assistant is transparent and should not be treated as an independent valuation.

## v5 fixes — August 2026
- AI chat now keeps comparison context scoped to the relevant turn instead of hijacking unrelated follow-ups.
- AI cart actions report successful completion and respect requested quantities.
- Added per-account AI conversation history, New Chat, conversation switching, persistent scrolling, and Listen/TTS controls.
- Added OpenRouter speech-to-text and text-to-speech endpoints for multilingual voice input/output; AI chat voice output defaults to Fish Audio S2.1 Pro Free while the free access window is available. Browser SpeechRecognition is preferred for voice input so basic voice chat does not consume transcription credits.
- Price filtering now has an explicit Apply action and multiple category filters remain combinable.
- Wishlist navigation is merged into the cart's Saved for later rail.
- Admin-only COD payment confirmation.
- Buyer cancellation is final; cancelled orders cannot be restored by seller/admin controls.
- Buyer return/report cases can open a support conversation with admin, and admin can reply in the same thread.
- Seller/buyer order messaging stores an explicit thread type and resolves recipients from the order.
- Product images use contain-style presentation in shopping/cart/order surfaces to reduce excessive cropping.
- AI cart commands now resolve explicit product nouns before stale product context and support removal as well as addition.
- Seller product editor accepts multiple local image files instead of requiring image URLs.
- Buyer/seller order chat renders chronologically, while support chat is isolated from buyer/seller threads.
- Return cases now expose status/next-step information and notify buyers when admin changes the case.
- Buyer filter state resets on account switch so categories and price ranges do not leak between accounts.

## Production persistence: Supabase

The production build supports a complete remote persistence mode. When `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are present, all application collections previously stored in the local SQLite-backed storage adapter are persisted in Supabase PostgreSQL through the `kalaa_records` table. Login sessions use `kalaa_sessions`. Uploaded product, review, and profile images use Supabase Storage.

### One-time Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase-schema.sql` from this repository.
3. Confirm the `kalaa-images` bucket exists and is public for reads.
4. In Render, add these environment variables:

```text
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
SUPABASE_STORAGE_BUCKET=kalaa-images
SUPABASE_RECORDS_TABLE=kalaa_records
SUPABASE_SESSIONS_TABLE=kalaa_sessions
SUPABASE_BOOTSTRAP_FROM_LOCAL=true
```

Never put the service-role key in browser code or commit it to Git.

### First production boot

With `SUPABASE_BOOTSTRAP_FROM_LOCAL=true`, an empty remote collection is initialized from the current local SQLite data shipped with the build. Existing remote rows are never overwritten by this bootstrap. This allows the existing demo/catalog state to move to Supabase without a manual data-copy step.

### Persistence boundary

- Supabase PostgreSQL: users, listings, carts, orders, notifications, messages, returns, disputes, payments, shipping events, audits, reviews, wishlists, wholesale requests, reports, and password-reset records.
- Supabase Storage: product/review/profile image uploads.
- Render: application runtime only.
- OpenRouter: AI/voice provider calls only; AI secrets remain server-side.

If Supabase is not configured, development falls back to the existing local SQLite mode so localhost development is not broken.


## AI image editing setup (V19)

KALAA uses Qwen Image Edit for seller-photo improvement. The supported routed path is Hugging Face Inference Providers -> fal.ai.

Required:
- `HF_API_TOKEN` with permission to make Inference Provider calls.
- `OPENROUTER_API_KEY` for free vision/listing analysis.

Optional:
- `FAL_API_KEY` can be configured for direct fal.ai image editing. This is useful if the Hugging Face routed allowance is exhausted, but fal.ai Model APIs use prepaid credits.

Important:
- A new HF token on an account with exhausted monthly credits does not restore the allowance.
- Do not put API keys in `public/` or browser code.


## V20 free-first image editing route

The seller photo editor now supports **QwenCloud/DashScope `qwen-image-edit` as the preferred provider**. QwenCloud documents a new-user free quota for real-time model inference, typically valid for 90 days; no payment method is required to activate the free quota. The app downloads the generated image URL immediately because QwenCloud output URLs are temporary. Optional Pollinations image editing is supported as a fallback when `POLLINATIONS_API_KEY` is configured. Paid fal.ai and Hugging Face routes remain available as later fallbacks.

Configure `DASHSCOPE_API_KEY` in `.env`. The key must stay server-side and must not be committed to Git.
