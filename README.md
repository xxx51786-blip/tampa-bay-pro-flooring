# Tampa Bay Pro Flooring website

Ten plain web pages. Any static host can serve this folder as it is.

- Wording, photos and cities: `src/build.mjs`. Run `node src/build.mjs` after a change to rewrite the pages.
- Look: `site.css`. Floor drawings, menu and estimate form: `site.js`.
- The "See it in your room" buttons open Roomvo once `ROOMVO` is set in `src/build.mjs`.
- Project photos go in `images/gallery`, then in the `PHOTOS` list in `src/build.mjs`.
- The estimate form writes a ready-to-send text or email. To have requests sent automatically, with photos, set `FORM_ENDPOINT` in `site.js` to a form service address.
