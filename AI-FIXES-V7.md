# KALAA AI Fixes v7

- Build My Listing now uses one complete free multimodal listing request instead of a sequential vision-then-writer chain.
- Free multimodal model attempts run in parallel so a slow/unavailable provider does not block the whole listing pipeline.
- Listing generation returns title, description, category, material, tags, suggested price range and confidence, with local validation/fallbacks.
- AI chat no longer treats every message as a catalog/listing request; general questions are allowed while marketplace facts remain grounded in the catalog.
- AI chat uses parallel free-model fallback and a useful non-listing fallback instead of the old listing-only response.
- Browser timeouts were increased so a slow free-model response is not immediately reported as a client timeout.
- No paid image-generation model is called; the photo enhancer remains local/free.
