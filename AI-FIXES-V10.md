# KALAA AI Image Listing — v10

Build My Listing now treats the uploaded product image as the primary source of truth.

## What changed
- The image listing pipeline no longer accepts the first model response just because it arrived first.
- Two free multimodal vision models are tested in parallel and a response is accepted only when it contains valid, useful product facts.
- A third free multimodal model is used as a fallback, followed by a small plain-English vision prompt.
- Vision response parsing accepts labelled text, JSON, markdown-wrapped output, and natural-language responses.
- Generic outputs such as "Handcrafted Product", "Artisan Product", "object", and "item" are rejected.
- Titles remove generic marketing words and must identify a specific product when the model provides one.
- Descriptions are restricted to visible product characteristics and do not append gifting/everyday-use marketing copy.
- If AI is genuinely unavailable, the UI stays usable without presenting a false generic AI result.
- The existing working AI Chat path is preserved.
- The image enhancer remains free/local browser enhancement; no paid image-generation request is made.

## Free vision order
1. google/gemma-4-26b-a4b-it:free
2. minimax/minimax-m3:free
3. google/gemma-4-31b-it:free

The first two are attempted in parallel so one slow model does not block the feature unnecessarily.
