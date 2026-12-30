# Acclence website

Static HTML, CSS and JavaScript. No framework and no build step needed to host it.

    docs/                 The website. GitHub Pages serves this folder.
      *.html              21 pages, plus 404.html
      assets/             CSS, JavaScript, images and the Poppins font
    src/
      content.py          All text, contact details and settings
      build.py            Page templates. Writes the HTML files in docs/

## Publish on GitHub Pages

1. Commit everything to the `main` branch.
2. Open Settings > Pages.
3. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/docs`. Save.

The site appears at `https://<user>.github.io/<repo>/`. All links are relative, so the repository can have any name.

## Edit

Change text in `src/content.py`, or layout in `src/build.py`, then run (Python 3, no packages):

    python3 src/build.py

This rewrites every HTML file in `docs/`, including the shared header and footer. HTML edited by hand is overwritten by the next build. To edit HTML directly instead, delete `src/`. CSS, JavaScript and images are edited in `docs/assets/`; the build does not touch them.

Preview: `python3 -m http.server 8000 -d docs`, then open http://localhost:8000

## Contact form

GitHub Pages cannot run PHP, so the old `contactscript.php` does not work here. By default the form opens the visitor's email app with the message filled in. To send it directly, set `form_endpoint` in `src/content.py` to a service that accepts JSON (Formspree, or your own API) and rebuild.

## Go live on acclence.com

1. Set `staging=False` in `src/content.py` and rebuild. This removes the `noindex` tag and adds canonical links and `sitemap.xml`.
2. Set `form_endpoint`.
3. Redirect the old addresses. Page names are unchanged, so on Apache this is enough in `.htaccess`:

       RewriteEngine On
       RewriteRule ^index\.php$ / [R=301,L]
       RewriteRule ^(.+)\.php$ /$1.html [R=301,L]
