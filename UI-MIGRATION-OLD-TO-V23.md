# KALAA v23 — Old UI migration

- Base application logic, backend, APIs, database, authentication, AI workflows, payments, orders, messaging, seller/admin workflows and current event handlers are preserved from `kalaa v23`.
- `public/styles.css` is copied from `kalaa-ui-improved` as the visual baseline.
- `public/index.html` uses the old UI stylesheet/font configuration and no longer loads the current `redesign.css`.
- `public/legacy-visual-compat.css` only bridges current-only markup to the old visual language and hides the newer decorative video backdrop.
- `public/app.js` is preserved except for `renderHomeEnhanced()`: the existing home actions/features remain, while the hero markup is mapped to the old UI structure.
- No backend/API/database files were replaced.
