# Tampa Bay Pro Flooring website

Plain web pages. Any static host can serve this folder as it is.

- Wording, photos and cities: `src/build.mjs`. Run `node src/build.mjs` after a change to rewrite the pages.
- Web address: `BASE` in `src/build.mjs`. Search engines read it, so change it when the domain changes and run the build again.
- Look: `site.css`. Floor drawings, menu and estimate form: `site.js`.
- Roomvo: its code is `ROOMVO` in `src/build.mjs`. The "See it in your room" sections stay hidden until Roomvo loads, which needs the web address registered with the Roomvo account.
- Project photos go in `images/gallery`, then in the `PHOTOS` list in `src/build.mjs`. The first one is also the Home page photo.
- The estimate form can send requests, with photos, to the business inbox through FormSubmit. `FORM_ON` in `site.js` turns this on for everyone; until then only `free-estimate.html?test` uses it. Otherwise, and whenever FormSubmit does not answer, the form writes a ready-to-send text or email.
