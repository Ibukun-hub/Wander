# WANDER

    npm ci
    npm test            # storage, route and enquiry logic
    npm run build       # dist-web/ (what Vercel deploys)
    npm run preview     # http://localhost:4173 with the production headers
    npm run build:single   # dist/index.html, one self-contained file

Static site: no server code, no environment variables, no third-party requests.
Saved places live only in the visitor's browser (localStorage).

src/scenes.js, regions/, countries/   the worlds      src/engine.js    camera, walking, transitions
src/main.jsx    interface                             src/journey.js   My Journey logic
src/traveller.js, arch.js, world.js, textures.js      models and materials, all drawn in code

If you add an external script, font, image or API, update the Content-Security-Policy in vercel.json.
