# KALAA AI Image Fix — V21

## Root cause found

The QwenCloud `qwen-image-edit` API returns the generated image as a **plain URL string** at:

`output.choices[0].message.content[*].image`

The previous build passed that string into `downloadImageAsDataUrl()`, but that helper expected an object shaped like `{ url: ... }`. The helper therefore rejected a successful QwenCloud response with:

`Image provider completed but returned no image URL.`

So QwenCloud could successfully finish the edit while KALAA discarded the result before the edited image reached the UI.

## Fixes

- Image-result downloader now accepts both a URL string and `{ url, content_type }` objects.
- QwenCloud response parsing scans all returned choices/content entries for a valid image URL.
- Data-URL results are also accepted defensively.
- Image-result download now has its own abort timeout and follows redirects.
- QwenCloud timeout default increased to 5 minutes.
- Browser image-enhancement and Build My Listing request timeouts increased to 6 minutes so the browser does not abort while QwenCloud is still working.
- Removed a stale, shadowed `compareProductImages()` implementation from an older provider path.
- Paid fal.ai / Hugging Face image fallbacks remain opt-in; the free-first path does not silently spend credits.

## Verification

A local integration test used a mock QwenCloud-compatible response containing a plain string URL exactly like the documented API response. The KALAA `/api/ai/image-enhance` endpoint returned HTTP 200, provider `QwenCloud (qwen-image-edit)`, a valid image data URL, and a different image payload from the input.

No private API keys were copied into this build or test archive.
