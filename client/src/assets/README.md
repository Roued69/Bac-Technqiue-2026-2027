# Teacher photo assets

This portable version includes four actual WebP binaries:

- `prizer.webp`: fictional adult male teacher, full body, 1280 × 1920.
- `prizie.webp`: fictional adult female teacher, full body, 1280 × 1920.
- `prizer-face.webp`: 256 × 256 face crop from the full-body image.
- `prizie-face.webp`: 256 × 256 face crop from the full-body image.

The two full-body images were generated for Prize2Pride on 29 December 2026 and visually checked. They are photorealistic fictional AI personas, not photos of real staff. Face thumbnails were cropped deterministically from these same images. Vite bundles the committed bytes, and the standalone builder embeds them as data URLs. No temporary signed asset URL is required.

Only the base portraits ship in this release. Wardrobe theme/unlock controls remain, but alternate outfit photographs are not supplied and no paid image generation runs automatically. Do not replace the human portraits with cartoons.
