/* The prompt behind each website, shown on its project page with a copy button.
   Keyed by project id. Share one directly with /projects?p=<id>#prompt */
export const PROMPTS: Record<string, string> = {
  space: `Build a premium, realistic landing page for a fictional company called "Space". It sends a small tug spacecraft to satellites in orbit to refuel them, move them, or bring them down safely.

LOOK
- It must feel like a real aerospace company: realistic and cinematic. No cartoon, flat or illustrated style.
- No photos, stock images or video. Everything is real-time 3D made with Three.js and custom shaders.
- Black, white and light grey only, so the colour comes from the 3D. Font: Host Grotesk, large and tight headlines. No neon, no purple gradients, no fake sci-fi HUD.

TECH
- Plain HTML, CSS and JavaScript modules, no build step. Load Three.js from a CDN with an import map.
- One fixed WebGL canvas behind the page, drawing a different 3D scene for each section.

3D MODELS
- Earth: real coastlines from world-atlas map data. Generate deserts, forests, mountains, ice, swirling clouds and night city lights in shaders, and bake them to textures at load. Add cloud shadows, sunlight glinting on the ocean, a thin blue atmosphere and a soft day/night edge.
- Tug: crumpled gold foil, white panels, two dark fuel tanks in an open metal frame, four electric engines with a blue glow, solar wings with visible cells, cameras, small thrusters, and three docking arms.
- Satellite: dark foil body, mirrored panels, two dish antennas, long blue solar wings and a metal launch ring.
- Use physically based materials, one hard sun, real shadows, and reflections of a bright Earth below and black space above.

SCROLL STORY (one pinned section, about 8 screens tall, smooth camera moves)
1. Hero: the tug above Earth. Headline: "Your satellite isn't dead. It's out of fuel." Buttons: "Book a tow" and "Watch the mission", which auto-plays the scroll until the visitor takes over.
2. The tug approaches the satellite from behind.
3. Close-up: the arms close around the launch ring.
4. Refuel: a propellant counter rises from 4% to 100%.
5. Relocate: the camera pulls back to the whole Earth and a line draws the path to a higher orbit.
6. Retire: the satellite burns up on re-entry, with glowing plasma, a long wake and sparks.

OTHER SECTIONS
- Tug viewer on light grey: drag to rotate. Picking a part (arms, cameras, tanks, wings, engines) moves the camera to it and shows it working.
- Orbit calculator: an altitude slider with real physics for lap time and speed, a to-scale orbit around the 3D Earth, and presets for the space station, broadband, Earth imaging, GPS and geostationary.
- Departures: a clean table of upcoming launches, marked as sample data.
- Contact: a short form over a sunrise seen from orbit. Demo only, sends nothing.

INTERACTION AND QUALITY
- The camera shifts slightly with the mouse.
- Text must never overlap the spacecraft. On phones, put the 3D above and the text below.
- Aim for 60 fps, and lower the resolution automatically on slow devices.
- Support keyboard use and reduced-motion settings.
- Write short, plain, specific copy. No invented testimonials or statistics.

When it's built, take screenshots of every section on desktop and mobile. Fix anything that looks fake, blurry, overexposed, cropped or overlapping before you finish.`,
};
