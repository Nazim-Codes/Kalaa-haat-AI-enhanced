# KALAA AI Image Improvement — V16

## Behavior
- Seller uploads a product photo in the existing Seller Studio flow.
- A free multimodal vision pass identifies presentation issues before editing.
- When needed, the app sends the original image to a free Recraft image-editing model through OpenRouter.
- Editing is restricted to presentation fixes: remove visible hands/persons, make the background pure white (#FFFFFF), improve exposure/lighting, framing/cropping, distracting shadows/glare, and overall marketplace presentation.
- The product itself is preserved: identity, silhouette, proportions, real colors, material/texture, craft details, and logos/markings.
- The editor is instructed not to redesign, recolor, add props, invent features, or reconstruct hidden product areas beyond what is minimally necessary.
- A second free vision pass compares original vs edited image. If product identity/material/details are not preserved, the original image is retained.
- A final free vision pass checks hands/background/product completeness. If it fails, the original image is retained.
- Image-editing failures never block listing generation; the seller can still review a listing generated from the original photo.
- The frontend waits up to 180 seconds for the complete listing pipeline because image editing may require multiple AI checks.

## Free-only safety
Only model IDs ending in `:free` are accepted for image editing. Paid Recraft model IDs are rejected instead of being used silently.

## V16.1 hotfix — vision model fallback

The photo-quality check could report `This model is unavailable for free` even though the app had a valid OpenRouter key. The cause was stale vision model IDs in `.env`: `getAiModelCandidates({ vision: true })` treated the configured `OPENROUTER_VISION_MODEL` as the first candidate, then fell through to older Qwen/MiniMax free IDs. When those endpoints were unavailable, the last provider error was shown to the seller.

The hotfix now puts `openrouter/free` first for every vision request. OpenRouter's free router dynamically filters for currently available models that support image understanding. Current explicit fallbacks include Gemma 4 26B A4B and NVIDIA Nemotron 3 Nano Omni, both currently listed as free multimodal models. This means an old `.env` vision slug no longer blocks photo inspection, image verification, or the image-improvement pipeline.


## V16.2 hotfix — catalog + editor routing

- Removed stale `minimax/minimax-m3:free` and old Qwen free slugs from the seller image/catalog fallback chain.
- Catalog generation now uses only the current free multimodal pool: `openrouter/free`, Gemma 4 26B A4B free, Gemma 4 31B free, and NVIDIA Nemotron 3 Nano Omni free.
- Catalog requests now ask for a JSON object explicitly, reducing the `Invalid photo-quality JSON` / invalid listing JSON failures caused by free models returning prose or markdown.
- Image editing now tries the current Recraft V4.1 Utility Pro free endpoint first, then Recraft V3 free, and ignores stale `.env` editor slugs that are not in the approved pool.
- The image editor remains free-only; no paid image model is silently called. OpenRouter currently lists the Recraft V4.1 Utility Pro `:free` endpoint as free and image-to-image capable.
- Build My Listing still falls back safely if an image-edit provider is unavailable, but the exact provider error is returned to the review screen instead of being hidden.


## V16.2 final image-editor correction

The previous V16.1 hotfix incorrectly treated Recraft `:free` catalog entries as callable through OpenRouter's `/api/v1/images` endpoint. Runtime testing proved otherwise: the endpoint returned `No model found for "recraft/recraft-v3:free"`.

The editor now uses the canonical callable image-model slugs without `:free`: `recraft/recraft-v4.1-utility` first, then `recraft/recraft-v3`. OpenRouter currently lists V4.1 Utility as a low-cost image model suited to product imagery and supports image input/output. Image generation is credit-based; it is not a free-tier operation.

The manual Improve photo action now runs the full verified improvement pipeline (quality check → image edit → product-preservation verification → final quality check). Build My Listing reuses a successfully improved photo instead of editing it a second time, preventing unnecessary latency and duplicate image-generation requests.


## V16.3 — Hugging Face Qwen Image Edit demo route

- Actual seller-photo editing now uses Hugging Face Inference Providers with `Qwen/Qwen-Image-Edit`, routed to fal.ai.
- The server sends the original product photo as a data URI and receives an edited image back.
- `HF_API_TOKEN` is required and must have Hugging Face `Make calls to Inference Providers` permission.
- `ALLOW_PAID_IMAGE_FALLBACK=false` by default, so the SIH demo cannot silently spend OpenRouter image credits if Hugging Face fails.
- The existing OpenRouter free vision models remain responsible for photo quality analysis, product-preservation verification, and listing generation.
- Hugging Face documents this exact image-editor pattern and the Qwen image-edit model; the routed inference provider has a small free-account credit allowance, so this is suitable for limited demo testing but is not unlimited free inference.

## V16.4 — Image-generation root-cause fix

- Removed the old OpenRouter/Recraft image-generation path from the runtime completely. KALAA now has one image-edit path only: Hugging Face Inference Providers → fal-ai → Qwen Image Edit.
- Fixed the Hugging Face queue URL construction. The previous build could duplicate the provider prefix while reconstructing status/result URLs, producing an invalid route and preventing the edited image from being returned.
- Fixed the second blocker: product-preservation verification was incorrectly a hard gate. Free multimodal models can occasionally return non-JSON even when JSON was requested, causing `Invalid image verification JSON` and making the app silently retain the original image. Verification is now non-blocking when unavailable; the final image-quality gate remains authoritative.
- Fixed the final quality gate so unknown/null quality signals are not treated as failure. The edited image is rejected only when the reviewer explicitly detects an unacceptable condition.
- Removed stale Recraft image model settings from `.env.example` and removed the paid image fallback code from the server.
- Build My Listing still reuses an image that was already improved, so it does not run a second image edit.


## V19 correction — Hugging Face Qwen Image Edit routing + reliable demo behavior

The previous V19 build had two functional issues:
1. The Hugging Face provider route could be constructed as `/fal-ai/fal-ai/qwen-image-edit`, because the configured provider model already contained the `fal-ai/` prefix.
2. The "Improve photo with AI" endpoint could decide that no edit was needed after an inconsistent/failed quality check, so the user could click Improve without an actual edit attempt.

V19 fixes:
- Uses the documented Hugging Face provider route exactly once.
- Uses the returned queue `status_url` and `response_url` instead of reconstructing them from assumptions.
- Accepts the Qwen Image Edit output URL and converts it back to a data URL for the existing KALAA UI.
- "Improve photo with AI" now explicitly forces an image-edit request. It does not silently skip editing because the quality check is uncertain.
- "Check photo with AI" now retries across the configured free multimodal vision pool and parses JSON defensively. If all vision providers fail, the UI reports the check as unavailable instead of pretending the photo is poor.
- Added an optional direct `FAL_API_KEY` fallback. When configured, KALAA tries direct fal.ai first; otherwise it uses Hugging Face -> fal.ai.
- Build My Listing still reuses a successful manual improvement and does not edit the same photo twice.
- The image editor remains Qwen Image Edit. Image editing is not an unlimited free service: Hugging Face free accounts have a small monthly Inference Provider allowance, and fal.ai Model APIs are prepaid/billable.

The image-edit provider requires an actual provider allowance. A new Hugging Face token on the same account does not reset depleted monthly credits.


## V20 free-first image editing route

The seller photo editor now supports **QwenCloud/DashScope `qwen-image-edit` as the preferred provider**. QwenCloud documents a new-user free quota for real-time model inference, typically valid for 90 days; no payment method is required to activate the free quota. The app downloads the generated image URL immediately because QwenCloud output URLs are temporary. Optional Pollinations image editing is supported as a fallback when `POLLINATIONS_API_KEY` is configured. Paid fal.ai and Hugging Face routes remain available as later fallbacks.

Configure `DASHSCOPE_API_KEY` in `.env`. The key must stay server-side and must not be committed to Git.
