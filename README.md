# Acclence website

Static HTML, CSS and JavaScript. No framework and no build step needed to host it.

    docs/                 The website. GitHub Pages serves this folder.
      index.html          Homepage
      about-us/ ...       One folder per page, so addresses have no .html: /about-us/
      assets/             CSS, JavaScript, images and the Poppins font
    src/
      content.py          All text, contact details and settings
      diagrams.py         All diagrams, drawn from data
      build.py            Page templates. Writes the HTML files in docs/

## Publish on GitHub Pages

1. Commit everything to the `main` branch.
2. Open Settings > Pages.
3. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/docs`. Save.

The site appears at `https://<user>.github.io/<repo>/`. All links are relative, so the repository can have any name.

## Edit

Change text in `src/content.py`, or layout in `src/build.py`, then run (Python 3, no packages):

    python3 src/build.py

Templates still write links as `about-us.html`; the build turns them into `/about-us/`.

This rewrites every HTML file in `docs/`, including the shared header and footer. HTML edited by hand is overwritten by the next build. To edit HTML directly instead, delete `src/`. CSS, JavaScript and images are edited in `docs/assets/`; the build does not touch them.

Preview: `python3 -m http.server 8000 -d docs`, then open http://localhost:8000. Do not open the files by double-clicking, because links between folders need a server.

## Adding a case study, question or office

- Case studies: `CASES` in `src/content.py`. Copy one entry and change it; the homepage tabs and the "Our work" page update themselves.
- Common questions: `FAQ` in the same file.
- Company figures: `STATS`. The homepage tiles and page descriptions also mention "18 years", so search for it in `src/` if that changes.

## Samples to replace

The client quotes, the leadership team and the phone number are samples. They are in `src/content.py`:

1. **Phone:** change `phone`, then set `phone_sample=False`.
2. **Quotes:** in `QUOTES`, put in the text, name and role, then set `sample=False` for each one. Use real quotes with written permission.
3. **Leadership:** copy your photo to `docs/assets/img/`, for example `leadership.jpg`. In `LEADERSHIP`, change `photo`, `alt` and `people`, then set `sample=False`. A wide photo, about 1600 x 700, fits best.
4. Run `python3 src/build.py`. It lists what is still a sample.

The preview shows samples with a "Sample" label. The live version (`--live`) leaves them out.

## Publish from a phone

Upload the website zip to the main folder of the repository. The action in `.github/workflows/deploy-zip.yml` unpacks it, replaces `docs` and `src`, deletes the zip and publishes the site. In Settings > Pages, the source must be GitHub Actions.

## Original diagrams

The diagrams from acclence.com are in `docs/assets/img/original/` as exact copies. Do not redraw or compress them. Their titles and descriptions are in `src/originals.py`.

## WhatsApp and social links

In `SITE` (`src/content.py`):

- `whatsapp`: country code and number, digits only. It is a sample now. Put in the final number, then set `whatsapp_sample=False`. Until then the live version leaves WhatsApp out.
- `whatsapp_text` and `whatsapp_topic`: the message that is filled in when the chat opens.
- `twitter` is still `#`. The live version leaves the X icon out until it has a link.

## Email

The contact form and the assistant share one sender. To switch it on:

1. Open https://web3forms.com and create a free access key with the address that should receive the messages.
2. In `src/content.py`, paste it into `form_key`. The key may be public, so it is safe in this repository.
3. Run `python3 src/build.py`, publish, and send yourself a test message.

Without a key, the visitor's own email app opens with the message filled in. To use another service, change `form_endpoint` as well.

`booking` adds a "Book a meeting" button to the contact page and the assistant. Use a Calendly or Microsoft Bookings link.

## Assistant

"Ask us" opens by itself 1.5 seconds after the page has loaded, in a small window. It stays minimized for the rest of the visit once someone minimizes it. On a phone it opens only on the first page. It never opens by itself on the contact page, so it does not cover the form. To change this, see the end of `docs/assets/js/assistant.js`.

It is not connected to an AI service. It searches the website's own content: pages, platforms, projects and guides, plus `EXTRA` (questions about the company) and `TERMS` (explanations such as "What is iPaaS?") in `src/assistant.py`. It understands typing mistakes, other words for the same thing, and follow-up questions such as "does it need coding?". When it has no good answer, it says so and offers a message to the team, WhatsApp and the contact page.

To teach it a new answer, add a line to `EXTRA` and run `python3 src/build.py`. The conversation stays in the visitor's browser until the tab is closed, unless they send a message.

## Insights and interactive parts

- Guides, checklist, self-check and the two small examples: `src/insights.py`. To add a guide, copy one entry in `GUIDES` and add its title and description to `SEO` in `src/content.py`.
- Buttons above the project diagrams: `SCENES` in `src/content.py`. The names after each text are the box names in `src/diagrams.py`.
- Platform finder: `CHOOSER` in `src/content.py`. It sorts the comparison table by the needs a visitor selects.

Without JavaScript, all text stays readable and the controls are hidden.

## Page tops, comparison and homepage example

All in `src/content.py`: `HEADS` (heading, text and button at the top of each main page), `PLATFORM_COMPARE` (table on the iPaaS page), `MENU_NOTES` (small text in the menu), `ORDER` and `ORDER_SYSTEMS` (the interactive order on the homepage).

## Homepage slides

Text, photos and buttons are in `SLIDES` in `src/content.py`, and the time per slide is `SLIDE_SECONDS`. To add a slide, copy one entry and add two photos to `docs/assets/img/`: `name.webp` (1920 x 850) and `name-m.webp` (900 x 750).

## Light and dark version

Light is the default. Visitors switch with the round button in the header, and their browser remembers the choice.
All colors are listed at the top of `docs/assets/css/style.css`: `:root` is light, `:root[data-theme=dark]` is dark. `assets/img/logo-dark.webp` is the logo for dark backgrounds.

## Contact form

GitHub Pages cannot run PHP, so the old `contactscript.php` does not work here. By default the form opens the visitor's email app with the message filled in. To send it directly, set `form_endpoint` in `src/content.py` to a service that accepts JSON (Formspree, or your own API) and rebuild.

## Animation

All animation is plain CSS in the "Motion" section at the end of `docs/assets/css/style.css`. A short script in `main.js` adds the class `seen` to a block when it scrolls into view. No animation library is used.

- Speed of the data signal: `.32s` per step, in the "Data flows" rules. Change it in both places.
- Speed of the client logos: `45` pixels per second, in `main.js`.
- To turn off one effect, delete its block of `.motion` rules. The content then simply shows without moving.

Visitors who have turned on "reduce motion" on their device see a still page.

## Search engine settings

- Titles, descriptions and page headings: `SEO` in `src/content.py`, one line per page.
- Extra text on platform pages: `PLATFORM_MORE` in the same file.
- `build.py` adds the structured data (company, services, breadcrumbs, questions) by itself.
- The image shown when a link is shared: `docs/assets/img/share.jpg`, 1200 x 630 pixels.

The preview in `docs/` carries a `noindex` tag on purpose, so it does not compete with acclence.com in Google.

## Go live on acclence.com

1. Set `form_endpoint` in `src/content.py`.
2. Run `python3 src/build.py --live`. This creates a `live/` folder without the `noindex` tag, and with `sitemap.xml`, `robots.txt` and `.htaccess`.
3. Take a backup of the current site, then upload everything in `live/`, including the hidden file `.htaccess`, to the web root. Remove the old `.php` pages.
4. Open `https://acclence.com/about-us.php`. It should move to `/about-us/`. The rules in `.htaccess` need an Apache server; on another server, set up the same redirects there.

Do not publish `docs/` on acclence.com, because Google would remove the site from its results.

## Design version 3

Open `/v3_home/`. Same 27 pages and the same text as version 2, with a film opening and faster motion: words shoot in and leave as a streak while the camera rushes forward, the headline fades over, and slides dissolve into each other. Cards light up in orange under the mouse.

- Opening film: `docs/assets/video/v3-opening.mp4` (`v3-opening-s.mp4` on phones), made with `src/films/render_v3.py`. The films of the other tabs are shared with version 2. They were made for Acclence. No stock footage and nothing from another company's website.
- Words and their timing: `WORDS` in `src/build_v3.py`. Headlines: `SLIDES` in `src/content.py` and `SECOND_TITLE` in `src/build_v2.py`.
- **Motion idea: film.** Below the opening, headings rush in with the same streak as the words in the film, figures roll like a counter, cards cut in from the right, photos open like a curtain, and a film runs quietly behind the dark sections. Every service page has its own film (`TOP_FILM` in `src/build_v3.py`; `stream`, `bridge` and `burst` are parts of the opening film).
- Look: `docs/assets/css/v3.css`. Motion: `docs/assets/js/v3.js`.
- Version 3 uses the styles and films of version 2. Keep `v2.css`, `docs/assets/video/` and `docs/assets/img/v2/` if you remove version 2.

## Design version 4

Open `/v4_home/`. Same 27 pages and the same text, with a real-time 3D world. Nothing is a film: the visitor's own computer draws it live.

- **Motion idea: one world you fly through.** Six systems stand on separate islands. Bridges build themselves, data crosses, and the scroll flies the camera to five places: integration, monitoring (a drone repairs a fault), results (scanned papers become data for three systems), nine platforms, and a book from which the whole world stands up. "Play the tour" does the flight alone.
- Light version = day, dark version = night with lit windows.
- Every inner page has its own 3D scene at the top. It follows the mouse and can be turned by pulling. The cards carry small models. Below, cards and headings stand up like paper in a pop-up book.
- Models, camera and events: `src/v4/*.js` (`models.js` has the islands, `world.js` the places, events and camera stops). All models are made in code for Acclence; no bought or borrowed 3D files. After a change there, run `src/v4/build.sh`. It makes `docs/assets/js/v4-world.js` and needs Node once.
- Uses three.js (MIT License), stored in the site. Nothing loads from another server.
- Which scene a page gets: `TOP` in `src/build_v4.py`. Look: `docs/assets/css/v4.css`. Motion and controls: `docs/assets/js/v4.js`.
- Browsers without 3D, slow computers, "reduce motion" and data saving get photos of the same scenes (`docs/assets/img/v4/`) with tabs. A slow computer first gets a simpler picture, then the photos.
- The chat opens by itself after the tour, so it never covers the scene.

## Design version 5

Version 4 is the first 3D world. Version 5 is the same world with the logo animation, night to day, moving models and clickable islands.

Open `/v5_home/`. Same 27 pages and the same text, with a real-time 3D world. Nothing is a film: the visitor's own computer draws it live.

- **Motion idea: one world you fly through.** Six systems stand on separate islands. Bridges build themselves, data crosses, and the scroll flies the camera to five places: integration, monitoring (a drone repairs a fault), results (scanned papers become data for three systems), nine platforms, and a book from which the whole world stands up. "Play the tour" does the flight alone.
- **The logo animation (idea from version 2, now in 3D).** Thousands of small cubes swirl together into the Acclence logo, fly home to the six systems, and build the logo again when the systems are joined. Then they travel with the camera, circle every stop, and build the logo a last time over the book. On platform pages they build that platform's logo. Code: `src/v5/swarm.js` (the cubes) and `playSwarm` in `world.js` (the timeline).
- **Night to day.** In the light version the opening starts at night and day breaks when the systems are joined (`dusk` and `dawn` in `v5.js` and `v5.css`). The dark version stays at night. The whole story takes about 5 seconds: logo at 1.4, systems apart at 3.2, sunrise from 3.7, joined at 5.2. The times are in `playSwarm` and `fly` in `src/v5/world.js` and in `tick` in `docs/assets/js/v5.js`. If someone scrolls earlier, it runs faster.
- Cubes fall out of the world and build the blocks with the four figures.
- Islands and platform cards can be clicked with a mouse. Their links are in `home()` in `src/build_v5.py`; the menus have the same links.
- Models have moving pieces (`k.part(...)` in `models.js`): the truck drives, the robot arm carries parcels, the laptop writes code, data travels over the layers.
- Light version = day, dark version = night with lit windows and stars.
- Every inner page has its own 3D scene at the top. It follows the mouse and can be turned by pulling. The cards carry small models. Below, cards and headings stand up like paper in a pop-up book.
- Models, camera and events: `src/v5/*.js` (`models.js` has the islands, `world.js` the places, events and camera stops). All models are made in code for Acclence; no bought or borrowed 3D files. After a change there, run `src/v5/build.sh`. It makes `docs/assets/js/v5-world.js` and needs Node once.
- Uses three.js (MIT License), stored in the site. Nothing loads from another server.
- Which scene a page gets: `TOP` in `src/build_v5.py`. Look: `docs/assets/css/v5.css`. Motion and controls: `docs/assets/js/v5.js`.
- Browsers without 3D, slow computers, "reduce motion" and data saving get photos of the same scenes (`docs/assets/img/v5/`) with tabs. A slow computer first gets a simpler picture, then the photos.
- The chat opens by itself after the tour, so it never covers the scene.

**To rebuild every version after a change, run `python3 src/build_v6.py`.** Use this command from now on: the older ones remove the pages of newer versions.

## Design version 6: "Show me my systems"

Open `/v6_home/`. Built by `python3 src/build_v6.py`, which is now the script that builds everything (base, then versions 1 to 6).

- **The bay (opening).** The visitor picks systems, each one rises from the sea as an island, the Acclence sign joins them and the sun rises. The page then shows how Acclence would connect them, platforms that could fit and the closest project. "Discuss this setup" writes the systems and a link into the contact form. The link (`/v6_home/?systems=sap,excel`) opens the same picture for the team.
- **To change systems, sentences or platform rules:** edit `SYSTEMS`, `HOW`, `PLATFORMS`, `PROJECTS` and `EXAMPLES` at the top of `src/build_v6.py`, then build again. They only use facts that are already on the website.
- **The marble run.** It is fixed to the page and built around the real text and cards (`src/v6/run.js`, `src/v6/lay.js`). The figures are real balls: 35 projects are 35 balls. If a figure changes on the homepage, the number of balls follows.
- **Other pages** are calm on purpose, with a still sky and no 3D.
- **3D code:** `src/v6/*.js`, joined into `docs/assets/js/v6-world.js` with `src/v6/build.sh`. Page script: `docs/assets/js/v6.js`. Styles: `docs/assets/css/v6.css`. Fallback pictures: `docs/assets/img/v6/`.
- Without WebGL, or on a slow computer, the same systems appear as a simple drawing. With "less motion" switched on, nothing moves.

## Design version 2

**Warm look (January 2027).** Light version: a warm morning sky. Dark version: a warm evening. The points no longer stay points: when a shape is complete, the filled picture appears in it (cloud, database, servers, document, book, the Acclence sign).

- Only version 2 loads these files: `docs/assets/css/v2-warm.css` (colours), `docs/assets/js/v2-solid.js` (the filled pictures) and `docs/assets/img/v2-warm/` (card pictures). `src/warm_v2.py` adds them as the last step of `src/build_v5.py`, because versions 3, 4 and 5 are made from the version 2 pages.
- Without WebGL, or on a slow computer, the films and the dark look are used as before.

Open `/v2_home/`. It has the same 27 pages and the same content as version 1, in the colours of acclence.com (navy and orange), with moving openings. Version 1 and the current design are not changed by it.

- **Motion idea: points of light.** About 42,000 points (18,000 on phones) stand for a company's data. They begin as six separate systems and build the Acclence "A". Then the same points flow into a new picture for every tab: server racks with a scan (Monitoring), a document that fills three systems (Results), the sign joined to nine platforms (Platforms) and an open book (Insights). Other pages show the subject of the page. All of it is drawn live by `docs/assets/js/v2-points.js`, so it reacts to the mouse.
- **Below the opening** the points form the circles around the figures, and the pictures on the cards come together from points (`docs/assets/js/v2.js`).
- **If a computer is too slow or has no WebGL**, films play instead. Visitors who ask their device for less motion see finished pictures without movement.
- **Chat** opens by itself as before. On the homepage it waits about 18 seconds, until the opening has finished, because it would cover it.

To rebuild, run `python3 src/build_v6.py` (see version 6).

## Design version 1 (for review, next to the current website)

A second design with the same text. Every page exists twice: `/about-us/` is the current design and `/v1_about-us/` is version 1. The homepage of version 1 is `/v1_home/`. The current pages do not link to version 1.

    python3 src/build_v6.py

builds every design. Use this command from now on: `src/build.py` alone writes the current pages and removes the `v1_` folders, until you run `build_v6.py` again. Text still lives in `src/content.py`, so one change updates both designs.

- Templates: `src/build_v1.py`. Look: `docs/assets/css/v1.css` (colors at the top). Moving lines, side tabs and sliding cards: `docs/assets/js/v1.js`. The first scene starts as a tangle, then the connection forms and the lines fall into order. The lines also give way to the mouse. **Motion idea: one line.** The same line draws the circles around the figures, joins the four steps, draws the outlines of the cards and the headings, and draws the subject of every service page in one stroke.
- Pictures: `docs/assets/img/v1/`, made for Acclence. Fonts: Red Hat Display and Red Hat Text, free under the SIL Open Font License.
- To remove version 1, delete the `docs/v1_*` folders, `docs/assets/img/v1`, the four `v1` files in `docs/assets` and `src/build_v1.py`.
