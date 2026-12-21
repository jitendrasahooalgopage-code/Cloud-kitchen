# Flame & Fork

A single-page, frontend-only Next.js cloud kitchen demo. Start with `npm ci --legacy-peer-deps` and `npm run dev`. The menu, story, offers and contact use in-page links. Dish details, cart and demo checkout use a dialog. Only cart quantities persist in local storage. Contact uses a reserved example email address. No service receives form submissions.

## Food presentation

Select one of five signature dishes for automatic playback, or scroll through the pinned sequence in either direction. Wheel, touch, pointer and keyboard input interrupt playback. Reduced motion uses the finished dish photos.

No GLB or GLTF files are included. The burger, pizza, biryani, pasta and dessert are generated food photography on textured planes in a shared perspective Three.js scene. Rotation is limited to the photographed views. The ingredient and product images are local WebP assets. Files 0–9 are menu photos. The remaining numbered files supply ingredients, cookware and the oven. Scene poses are defined in app/canvas.tsx.

## Verification

Run `npm run lint` and `npm run build`. With the app running and Chrome installed, run `node verify.mjs`. Set SITE_URL to the local server URL if using a custom port. The browser checks exercise playback, reverse scroll, mobile reduced motion, search, cart persistence and demo checkout.
