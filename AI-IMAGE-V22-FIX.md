# KALAA V22 — QwenCloud Image Edit Final Fix

## Root causes fixed

1. The QwenCloud image-edit endpoint returns generated images at `output.choices[*].message.content[*].image` as URL strings. The integration previously depended too heavily on one response shape and could fall through to the generic `Image provider completed but returned no image URL` error.
2. `qwen-image-edit` does **not** support the `prompt_extend` parameter. The request no longer sends it.
3. The previous Build my listing pipeline could catch an image-edit failure and silently continue with the original seller photo. Build my listing now uses the same forced image-edit path as the explicit Improve photo with AI action and stops instead of silently publishing/previewing the untouched image.
4. The final AI quality reviewer could reject a successfully generated image and cause KALAA to fall back to the original. Final quality review is now advisory after a verified generated image; the edited image is retained so the seller can review it.
5. QwenCloud response parsing now accepts the documented response and defensive compatible variants, then tries to download each discovered image reference.
6. The server exposes `/api/health` with the build identifier and active image provider/model so a stale server process is easy to detect.

## Current image-edit path

Seller image -> QwenCloud `qwen-image-edit` -> returned image URL -> immediate server download -> KALAA data URL -> product-preservation review -> final quality review -> edited image shown in the UI.

Build my listing follows this same path and requires a successful changed image when a product photo is supplied.

## Important deployment step

Restart the KALAA Node server after replacing the files. The `.env` file is loaded at server startup. Keep `DASHSCOPE_API_KEY` server-side only.

The health endpoint should report:

- build: `KALAA-v22-QWEN-IMAGE-EDIT-FINAL`
- imageEditor.provider: `QwenCloud`
- imageEditor.model: `qwen-image-edit`

QwenCloud generated image URLs are temporary, so the server downloads the result immediately.
