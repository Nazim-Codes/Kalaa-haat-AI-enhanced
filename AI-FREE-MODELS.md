# KALAA AI — Free-only configuration

KALAA uses OpenRouter's free model router for text and vision. The application never sends image-generation requests to a paid image model.

Required server setting:

`OPENROUTER_API_KEY=...`

Recommended defaults:

- `OPENROUTER_MODEL=openrouter/free`
- `OPENROUTER_VISION_MODEL=openrouter/free`
- `OPENROUTER_VISION_FALLBACK_MODEL=minimax/minimax-m3:free`

The server automatically retries free models when a provider is unavailable. Build My Listing, AI Chat, Recommendations, Translation, image understanding, and Check Photo with AI all use the shared free-model request layer.

The photo enhancer is local browser processing. It is intentionally not a paid generative image editor.

Use `POST /api/ai/test` to verify that the server can reach OpenRouter. `GET /api/ai/status` shows whether the server actually has an API key loaded.
