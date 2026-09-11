# KALAA AI fixes v8

- Reworked Build My Listing image pipeline to use free multimodal vision first.
- Vision output no longer depends on strict JSON; it accepts a compact labeled response and has a JSON compatibility fallback.
- Free router is tried first, followed by current free multimodal fallbacks.
- Product type, category, visible material, features, description, tags and conservative price are derived from the visual result.
- The old silent fallback to a generic "Handcrafted Product / Other / Unknown" is only used when every free vision request genuinely fails.
- Chat and the rest of the existing AI features are unchanged from v7.
