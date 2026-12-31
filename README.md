# Tampa Bay Pro Flooring website

Plain web pages. Any static host can serve this folder as it is.

- Wording, photos and cities: `src/build.mjs`. Run `node src/build.mjs` after a change to rewrite the pages.
- Web address: `BASE` in `src/build.mjs`. Search engines read it, so change it when the domain changes and run the build again.
- Shower and backsplash drawings: `src/walls.mjs`, until there are job photos (swap them in `WALLS` in `src/build.mjs`).
- Look: `site.css`. Orange is `#ff9142`, or `#eb6e1a` where it sits on white (logo, icons, menu underline). Floor drawings, menu and estimate form: `site.js`.
- Roomvo: its code is `ROOMVO` in `src/build.mjs`. The "See it in your room" sections stay hidden until Roomvo loads, which needs the web address registered with the Roomvo account.
- Project photos go in `images/gallery`, then in the `PHOTOS` list in `src/build.mjs`. The first one is also the Home page photo.
- The estimate form writes a ready-to-send text or email. To have requests emailed automatically, put a Web3Forms access key in `FORM_KEY` in `site.js`. The free plan has no photos, so customers are asked to text those.
