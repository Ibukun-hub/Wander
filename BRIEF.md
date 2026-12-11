# WANDER — region builder brief

WANDER is a cinematic, real-time 3D travel exploration game (Three.js, procedural, no external assets).
A traveller walks through an old door, takes one of four roads (N/E/S/W) to a **region lookout**, picks a
country seen from there, arrives, and walks to real landmarks that open an info sheet. Japan is built and
the owner loves it. You build more countries **at the same visual quality or better**.

## Read first
- src/scenes.js — `japan()` and `east()` are your quality reference; `base`, `paint`, `paving`, `palms` exported.
- src/world.js (sky, terrain, grass, trees, conifers, rocks, scatter, ridge, cone, water, drift, mist, instances)
- src/arch.js (hipRoof, machiya… show how to write architecture with the `Bag` merger), src/util.js, src/textures.js
- src/countries/japan.js and eastLookout.js — the exact data shapes
- src/engine.js (arrive, visit, enterCountry) so you know how your data is used.
Reference screenshots of the bar: run `node build.mjs --only=east && python3 snap.py east` if useful (or look at /tmp/wander/east.png).

## Your file
Only create/edit files inside src/regions/ named for your region (e.g. src/regions/north.js, plus
src/regions/north-*.js helpers if you want). NEVER edit shared files — others are building in parallel.
If you find a shared-code bug, report it instead.

```js
export default {
  lookout: {                         // North/South/West only. East's lookout already exists.
    build(){...; return S},          // S = base('north', env); sets S.height, S.anchors = {countryId: V(x,y,z)} (sign positions)
    home:{pos,look,fov:55},          // sees all four countries, each recognisably different, left→right in list order
    spawn:[x,z], enter:[x,z],        // traveller walks spawn→enter on arrival (he starts facing -z)
    veil:'#hex', line:'Choose where to set foot.',
    views:{countryId:{pos,look,walk:[[x,z]...]}},   // camera glide toward that country before the fade
  },
  countries:[ country, ... ]
}
country = {
  id:'norway', name:'Norway', line:'one evocative, plain sentence', veil:'#light hex (dark text is drawn on it)',
  build(){ const S=base('norway',env); ...; S.height=H; S.anchors={placeId:V(...)}; S.traveller.position.set(x,H(x,z)+.06,z); return S; },
  home:{pos,look,fov:55}, spawn:[x,z], followZ:-14 /* shadow focus offset */,
  hub:[x,z],                         // crossing point he returns through
  arrival:{ keys:[{pos,look},...],   // camera starts at keys[0], passes the rest, ends at home. Make each country's
            duration:5, walk:[[x,z]], speed:2.2 },  // arrival DISTINCT (descent, lateral reveal, low push through an arch, crane up…)
  places:{ 'norway-geiranger': {
     name, local /*native name, optional*/, lang /*BCP47*/, area:'Western fjords', base:'Geiranger' /*town you'd sleep in*/,
     line:'one or two sentences', do:[three things], info:[['Getting there',..],['Hours',..],['Entry',..],['Go',..]],
     walk:[[x,z],...], cam:[x,y,z], look:[x,y,z], anchor:[x,y,z] /* floating label */,
     close:{cam,look,fov}, farFov:52 /* optional */ }, ... }   // ≥3 places per country, REAL places only
}
```
Place ids must be prefixed with the country id. List order of countries is the order given in your task.

## Visual quality rules
- Every country is its own world: own sky/light/weather/time of day, own terrain form, own vegetation, own
  materials and architecture. Never a reskin of another country or of Japan.
- Each landmark must be recognisable from its real silhouette and proportions (e.g. Eiffel Tower's curved
  tapering lattice and arches; Colosseum's tiered arcades and broken outer ring; basalt columns). Model it
  properly with merged geometry, not a box with a cone. Procedural canvas textures welcome (make them in your file).
- Fill foreground, midground, background; use fog and ridges for depth; water where the real place has it.
- No brand marks, no figures of real people, no copyrighted artworks. Statues/monuments that are themselves
  landmarks should be simple and respectful. It's an imaginative composite: landmarks from one country sit in
  one walkable scene, like Japan's.
- Performance matters (phones): merge with Bag, use InstancedMesh, aim < ~250 draw calls, ≤2 water planes,
  ≤4 point lights, a country build under ~1.5 s on desktop. Dispose is handled by the engine; do not cache
  geometries or GPU objects in module variables (materials/textures may be cached).

## Content rules
- Practical info must be true. Verify with WebSearch (opening hours, entry fee, how to get there, season);
  prefer official sites. If you can't confirm a figure, say it plainly ("Ticketed. Check current prices")
  rather than guessing. Information is "checked December 2026". Mention access limits/closures if current.
- Copy: plain, sensory, short; sentence case; no marketing clichés.
- Camera at a place: the sheet covers the right ~420px on desktop (the engine shifts the view, so just centre
  the subject), and the traveller should be visible, with nothing (roof, tree, rock) blocking the camera.
  `walk` must end near the camera's view, not inside geometry. Anchors should not overlap on screen from home.

## Check your work — required
    node build.mjs --only=<region> && timeout 590 python3 snap.py <region> [lookout|countryId ...]
    python3 sheet.py /tmp/wander/<region>.png /tmp/wander/<region>/*.png     # then Read the png
It runs on slow software rendering with other builders on the same 2 cores, so snap one country at a time
and be patient. LOOK at every country's home view and every landmark view; fix blocked cameras, floating or
sunken objects, unrecognisable landmarks and flat composition; re-shoot. Also check the journal "close" shot
framing by clicking the sheet image area in your screenshots (it shows `close`).

## Final report (short)
Countries done, landmarks per country, any fact you could not verify, anything still visually weak (be honest).
