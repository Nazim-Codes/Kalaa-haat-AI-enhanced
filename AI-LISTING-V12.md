# KALAA v12 — Stillwater + Restored Working AI Listing

This release keeps the v10 Stillwater/performance layer and restores the proven AI image-listing generation path from KALAA v11.4-Local-AI-Listing-Fix.

## AI listing
- Uses Qwen3-VL 235B A22B Thinking (free) as the primary visual catalog model.
- Uses Qwen2.5-VL 32B Instruct (free) as the fallback.
- Sends the original uploaded image to the vision model, matching the previously working listing flow.
- Generates title, description, category, material, tags, price range and image analysis.

## Language
- Restores the visible seller/guest language picker.
- Keeps the existing multilingual seller interface and listing translations.

## Stillwater
- Retains the v10 Stillwater visual layer and SPA rendering behavior.
- The redesign CSS no longer hides the language picker.
