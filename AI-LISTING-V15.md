# KALAA v15 — Free Vision Router Fix

## What changed
- Build My Listing no longer depends on a hard-coded free vision endpoint as its first choice.
- The catalog pipeline now tries `openrouter/free` first. OpenRouter's free router dynamically selects an available free model that supports image input.
- Specific free multimodal models remain as fallbacks.
- No image enhancement/generation is used in Build My Listing.
- The uploaded product image is sent directly to the catalog vision request.
- If all free vision attempts fail, the application still shows the real provider error instead of silently presenting an AI-looking fake listing.
- The existing language feature and duplicate-listener fix are preserved.
