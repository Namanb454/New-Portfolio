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
  daylong: `Build a premium, realistic landing page for a fictional home solar company called "Daylong". It fits solar panels and a battery to houses. The big idea: scrolling moves the sun. The page is one day at one house, from sunrise to night.

LOOK
- It must look real: natural light, real materials, real proportions. No cartoon, flat or illustrated style.
- No photos, stock images or video. Everything is real-time 3D made with Three.js and custom shaders.
- The colour comes from the sky and the time of day. The interface is white text, near-black, a cool zinc grey and one sun yellow (#ffc62e) for buttons. Fonts: Funnel Display for headlines, Funnel Sans for text.

TECH
- Plain HTML, CSS and JavaScript modules, no build step. Load Three.js from a CDN with an import map.
- One fixed WebGL canvas behind the page, drawing a different view for each section.

3D WORLD
- Sun: work out its real position from the hour, the month and a latitude of 40 degrees north. It rises in the east and sets in the west, and turns warmer near the horizon.
- Sky: a physically based atmosphere with soft clouds, and stars at night. Use the same sky to light the scene and for reflections.
- House: a long, simple gable house in dark timber with a grey standing-seam metal roof, large glass doors, a furnished room inside, a wooden deck and stepping stones. Build it to real dimensions in metres.
- Solar panels: 20 on the south-facing roof, in two rows of ten, with visible cells, glass and rails.
- Battery: a white wall unit with a light strip that shows its charge, beside a small inverter with a cable from the roof.
- Garden: thin blades of grass in uneven tufts moving in the wind, trees built from real branches with thousands of small leaves that let light through, a layered wood in the distance and a planter on the deck. Vary the size, lean and colour of every plant so nothing looks copied. Avoid round, puffy trees and thick, bright green grass: they are what makes a scene look like a cartoon.
- Materials: dark, slightly uneven timber boards, metal with faint streaks, and glass that reflects the actual garden and sky. Nothing perfectly clean or perfectly flat.
- Accurate shadows, haze in the distance, and exposure that adapts from bright noon to night. Lamp light must stay inside the rooms and never leak through walls.
- Camera: finish every frame like a real lens, with soft contact shadows in corners, a gentle glow around bright light, film-like highlights, slightly darker edges and a trace of grain.

SCROLL STORY (one pinned section with smooth camera moves, and a sun-path arc with a clock and buttons to jump to each moment)
1. Sunrise: a low view of the house with a bare roof. Headline across the full width: "Put your roof to work". Buttons: "Check my roof" and "Play with the sun".
2. Morning: the camera rises and the panels land on the roof one by one. "On the roof in a day".
3. Noon: one panel lifts off and comes apart into glass, cells, backing sheet and frame, each labelled. "Light in, power out".
4. Afternoon: close-up of the battery filling up, with a live percentage. "Save the extra for later".
5. Night: the sun sets, the stars come out and the windows glow. "The lights stay on".

OTHER SECTIONS
- Drag the sun: full screen. Drag across the sky, or use the time and month sliders and a clear or cloudy switch. The light and shadows change live, and so does the power output in kW, calculated from the sun's angle to the roof. Say in plain words what that much power could run.
- Roof planner: a monthly bill slider adds or removes panels on the 3D roof and shows the panel count, yearly power, savings and payback time. Mark the prices as samples.
- Steps: a clean four-row table from first visit to switch-on.
- Contact: a short form over the house at night. Demo only, sends nothing.

INTERACTION AND QUALITY
- Give every section a different composition. Don't put text on the left and an object on the right every time.
- The camera shifts slightly with the mouse.
- Keep text readable over the scene at every time of day.
- Aim for 60 fps. Only redraw shadows when something moves, prepare every scene before the first scroll so nothing stutters, and lower the resolution automatically on slow devices.
- On phones, use separate camera angles with the house above and the text below, and keep the labels on screen.
- Support keyboard use and reduced-motion settings.
- Write short, plain, specific copy. No invented testimonials or statistics.

When it's built, take screenshots of every section on desktop and mobile. Fix anything that looks fake, too dark, overexposed, cropped or overlapping before you finish.`,
  foolscap: `Build a premium, realistic landing page for a fictional AI company called "Foolscap". It reads a business's invoices, contracts and receipts, checks them, files them and answers questions about them. The big idea: show the AI through real paper, not robots, brains or glowing particles.

LOOK
- It must look like a real studio shoot of real paper: soft light, true shadows, paper that bends and lets a little light through. No cartoon, flat or illustrated style.
- No photos, stock images or video. Everything is real-time 3D made with Three.js and custom shaders.
- A deep ink blue (#1c2c9c) studio, white paper and highlighter yellow (#ffe53b) as the only accent. Font: Schibsted Grotesk, heavy and tight. No purple gradients and no chat-bubble clichés.

TECH
- Plain HTML, CSS and JavaScript modules, no build step. Load Three.js from a CDN with an import map.
- One fixed WebGL canvas behind the page, drawing a different scene for each section.
- Draw every document in code on a canvas: invoice, contract, lease, receipts and so on, with believable sample details that agree with each other. Use these as the paper textures so the pages can be read up close.

SCROLL STORY (one pinned section with smooth camera moves, and small buttons to jump to Read, Mark, Check and File)
1. Hero: a storm of hundreds of loose pages in the air. Headline: "Hand over the whole pile". Buttons: "Get started" and "Ask it something".
2. Read: one invoice flies out to the front and a band of light scans down it. "It reads every page".
3. Mark: highlighter strokes draw themselves over the sender, the due date and the amount, each with a label. "It marks what matters".
4. Check: a red pen circles a mistake. The order said $4,280 and the invoice says $4,820. "It catches what people miss", with "$540 too much" set large.
5. File: the whole storm settles into three neat stacks labelled Invoices, Contracts and Receipts. "Then it files the lot".

OTHER SECTIONS
- Ask the pile: a question box and suggested questions about the sample documents. The right page comes out of the pile with the exact line highlighted, and the answer names its source. Run it in the browser with prepared answers, and say so plainly when it doesn't know.
- Approvals: a payment page on a desk with a rubber stamp. Clicking anywhere on the page stamps it there, leaving real-looking ink. Also give buttons for "Approve it" and "Send it back".
- Pricing: a slider for pages a month grows a pile of paper drawn to true scale, and compares its height with everyday things. Show the monthly price and the price per page, marked as samples. More pages must never cost less in total.
- Contact: a short email form with a paper plane. Demo only, sends nothing.

INTERACTION AND QUALITY
- Give every scene its own composition: a full-width headline, a page filling the screen, text in a corner. Don't put text on the left and an object on the right every time.
- The camera and the paper respond slightly to the mouse.
- Text must never sit on top of busy paper without a clear background behind it.
- Aim for 60 fps, and lower the resolution automatically on slow devices.
- On phones, reframe every scene so the paper and the text both fit.
- Support keyboard use and reduced-motion settings.
- Write short, plain, specific copy. No invented testimonials, customer logos or statistics.

When it's built, take screenshots of every section on desktop and mobile. Fix anything that looks fake, blurry, cropped or overlapping before you finish.`,
  tarn: `Build a premium, realistic landing page for a fictional architecture studio called "Tarn" that designs houses on lakes. The big idea: scrolling walks the visitor through one house while a whole day passes, from blue hour to dark.

LOOK
- It must look like a real architecture film. No cartoon, flat or illustrated style, and no toy-like shapes.
- No photos, stock images or video. Everything is real-time 3D made with Three.js and custom shaders.
- The house: a long, low glass pavilion on a timber terrace over the water, a board-marked concrete wall along the back, and a dark burnt-timber bedroom box resting across the roof. Add a courtyard tree and a jetty. Model it in metres, at true scale.
- Furnish it properly: sofa, bookshelf with books, fireplace, kitchen island, a table for eight, pendant lamps, open stairs, bed and bath.
- Around it: a still lake, boulders, spruce forest, mist and snowy mountains.
- Page colours: near-black ink (#11181a), cool paper grey (#e6e9e7) and white. The only warm colour comes from the lamps inside the house. Font: Albert Sans, light and large.

REALISM (this matters most)
- Physically based sky and sun, with a proper blue hour. Real sun angles for the time of day.
- Bounced light indoors: calculate it once at load in a web worker on a grid of points through the house, for the sky, the lamps and several sun positions, then blend between them.
- Soft shadows, contact shading in corners, a gentle glow on lamps, film-style colour and slight grain.
- The lake mirrors the house and ripples where the pointer moves.
- Draw all material textures in code: concrete with board marks and tie holes, oak, burnt timber, limestone.

TECH
- Plain HTML, CSS and JavaScript modules, no build step. Load Three.js from a CDN with an import map.
- One fixed WebGL canvas behind the page, drawing a different camera view for each section.

SCROLL STORY (one pinned section with one continuous camera move)
1. Hero, blue hour: the lit house seen low across the lake. Headline: "We design houses that sit on the water".
2. Plan: the camera rises until it looks straight down, and the house is sliced open from the roof to become its own floor plan, with cut walls in black and each room labelled with its size. "It starts as a plan".
3. Living room, morning: the camera drops into the plan and the walls and roof build back up around it. "Morning comes in low".
4. Kitchen, midday: one glass panel slides open to the terrace. "Eight at the table".
5. Bedroom, late afternoon: up the open stairs to the bed, the bath and the lake. "The bath has the best view".
6. Jetty, evening: out over the water, then turn back to the house. "Then the lamps come on".
Show a small clock and a mini floor plan with a dot and viewing cone that follow the camera.

OTHER SECTIONS
- Try the house: full screen. Click a room on the floor plan to stand in it and drag to look around. Change the walls (concrete, burnt timber, limestone) and the floor (concrete, oak), with each new material sweeping through the house. A time slider moves the sun and turns on the lamps.
- How we work: an architect's elevation draws itself line by line as you scroll through four stages. In the last stage the real 3D house wipes across the drawing, lined up exactly with it.
- Contact: "Where's your water?", a short form over the house at night. Demo only, sends nothing.

INTERACTION AND QUALITY
- Give every section a different composition. Don't put text on the left and an object on the right every time.
- The camera shifts slightly with the mouse.
- Text must never sit on lamps, furniture or labels, and must stay readable at every time of day.
- Aim for 60 fps. Only redraw shadows when something moves, use simpler shapes for small rocks and distant trees, and lower the resolution automatically on slow devices.
- On phones, reframe every camera so the whole plan and the house fit, with the text clear of both.
- Support keyboard use and reduced-motion settings.
- Write short, plain, specific copy. No invented awards, testimonials or statistics.

When it's built, take screenshots of every section and of the moves in between, on desktop and mobile. Fix anything that looks fake, too dark, overexposed, cropped or overlapping before you finish.`,
  runout: `Build a one-page website for a made-up company called Runout. It rescues old recordings for record labels, broadcasters and museums, and turns them into a library people can search and play. The name comes from the last groove on a record.

Use plain HTML, CSS and JavaScript modules with three.js from a CDN. No build step, no photos, no video, no 3D model files and no audio files. Everything you see and hear is made in code.

The look
It must look like a photograph, never like a cartoon or an illustration. The setting is an old recording room in late sun. A 1950s record player sits on a worn oak desk: walnut case, chipped cream enamel, a cast metal platter with speed dots, an S-shaped chrome arm. Behind it are shelves full of records and a valve amplifier with glowing glass valves. Sun comes low through a wooden window frame and casts real shadows.
- Draw the wood grain, chipped paint, worn metal and dust with shaders and canvas.
- Make the record show long streaks of light along its grooves, the way real vinyl does.
- Light the room from itself: render it once and use that for reflections.
- Finish like a camera: shallow focus, soft shadows that spread with distance, contact shade, slight glow, film-like highlights, a little grain.
- Colours: near-black brown, warm cream, and one deep label red. Type: Familjen Grotesk, very large and bold.

The scroll story (one tall section with a pinned screen; scrolling moves the camera)
1. "Save the sound before it fades." A record leaves its sleeve and lands on the player.
2. "Every play wears it away." The needle drops, seen close up.
3. "This is the groove." The camera dives inside. The groove is now a canyon of black vinyl with grit, fibres and gouges, and a huge amber diamond rides through it.
4. "We read it with light." The diamond lifts away and a line of light sweeps forward, clearing the dirt and rebuilding the walls. The sound turns clean as it passes.
5. "Now take it for a spin." The player from above. Drag the record and the sound follows your hand, forwards and backwards. Buttons for 33, 45 and 78.
6. "Then nothing is lost on a shelf again." The camera rises to the shelves.

Then
- An archive with a search box and mood filters. Choosing a recording sends the old record back to its sleeve and lays down the new one, with its own printed label and its own tune.
- A full red section with a before-and-after sound wave. Dragging the handle changes what you hear.
- A cream section with a large list of formats and what goes wrong with each, then what the client gets back.
- A contact form over the same room in the evening, lit by the valves. Say clearly that it is a demo.

Sound
Write short jazz loops in code with Web Audio: electric piano, bass, brushes and a soft lead. Play them through an AudioWorklet that reads the loop at the record's real speed, including backwards. Add crackle, hiss and a narrow, worn tone for the damaged version. Keep sound off until the visitor asks for it.

Quality
Every scene needs its own layout. The knobs on the player must work. It must work on phones, with a keyboard and with reduced motion. Aim for 60 frames a second, and lower the picture's sharpness a little on slower computers instead of dropping frames. Use short, plain sentences.`,
  leadline: `Build a one-page website for a made-up company called Leadline. It is a small deep-sea survey team with its own three-person submersible. Research groups, cable companies and wreck investigators hire it to go down, look, and bring back a map. The name comes from the weighted rope sailors once dropped to find the bottom.

Use plain HTML, CSS and JavaScript modules with three.js from a CDN. No build step, no photos, no video, no 3D model files and no audio files. Everything you see and hear is made in code.

The idea
The page is one dive, from the surface to 2,400 metres. A real-looking rope hangs down the left side, marked with cloth and leather the way sailors marked it. The lead weight on it shows the depth. Visitors can scroll, drag the weight, or press "Start the dive".

The look
It must look filmed, never like a cartoon or an illustration.
- The submersible is safety yellow: a clear acrylic sphere with three seats between two long hulls, an arch of four lamps, a working arm, a sample basket, thrusters, bolts, seams, chips and stains. It is the only strong colour until the map appears.
- Trace every pixel through air, surface and water, so the waterline can cut across the screen. Waves reflect the sky and the submersible, and bend what is below them.
- Under water, light fades by colour: red first, then green, then blue. Add shafts of sun, ripples of light on the hull, drifting particles and bubbles.
- Lamp beams light the water itself and cast real shadows.
- Finish like a camera: slight glow, film-like highlights, a little grain.
- Type: Sofia Sans Extra Condensed, very large and bold, with Sofia Sans for reading. Colours: near-black sea blue, pale chart blue and safety yellow.

The scroll story (one tall section with a pinned screen; scrolling moves the camera)
1. "Most of the sea floor has never been seen." A grey-blue morning, with the submersible floating in real waves.
2. The camera sinks through the surface, half above and half below.
3. "Then the noise stops." The submersible from below in sunlit water.
4. "Red is the first colour to go." A colour card on the front loses its colours as the depth climbs to 200 metres. A button shines a lamp on it and the colours come back.
5. "Below here it's always night." At 1,000 metres the lamps come on. Move to aim them. Small living lights and faint jellyfish drift in the dark.
6. "Then the floor starts to smoke." Rock chimneys pour out black water beside red and white tube worms.
7. "Sound shows what light can't." A sonar pulse spreads out and turns the dark sea floor into a coloured 3D map with contour lines. Tap to send more.

Then
- The map: drag to turn it, pick two points to measure between them, or send another pulse.
- Four services, each set at its own depth, stepping down the page with giant numbers.
- A printed survey sheet drawn from the same sea floor. Move across it to cut a slice through the ground.
- The submersible in clear water: look at each part, turn it by hand, or take it apart.
- A yellow section showing one dive day as a depth graph you can move through.
- A contact form back at the surface at sunset. Say clearly that it is a demo.

Sound
Make surf, a quiet underwater hum, the rumble of the vents and a sonar ping with Web Audio. Change the mix with depth. Keep sound off until the visitor asks for it.

Quality
Every scene needs its own layout. Use true ocean facts, and keep sea life small, distant and half seen. It must work on phones, with a keyboard and with reduced motion. Aim for 60 frames a second: work out the waves once per frame into a texture, prepare every scene while loading, and lower the picture's sharpness a little on slower computers instead of dropping frames. Use short, plain sentences.`,
  fourthwheel: `Build a landing page for Fourth Wheel, an invented company that makes forty hand-wound watches a year. It must not look like a product page. The visitor has shrunk and is standing inside the watch.

The idea. The movement is a hall as big as a cathedral. At the far end is the back of the dial: a round window of glowing glass, 30 metres wide, with its Roman numerals reversed because we see it from behind. Gears the size of buildings hang in front of it. Everything is still, dark and silent until the visitor winds it. Then the whole hall wakes up.

Tech. Plain HTML, CSS and JavaScript modules, three.js 0.169 from a CDN, no build step, no photos, no video, no downloaded models. Everything is modelled in code and rendered live. It has to look real, never like a cartoon or an illustration.

The hall
- One world unit is one metre. A drum 18.6 m in radius with ribs and rivets. A floor of worn dark steel plates that reflects the glowing dial, more sharply where it is polished.
- A real gear train that meshes: barrel 80 teeth into a 10-leaf pinion, centre 64 into 8, third 60 into 8, fourth 80 into 8, a 15-tooth escape wheel, a lever with two ruby pallets, and a balance wheel with screws and a breathing hairspring. Calculate each starting angle so the teeth interlock.
- Shafts sit in ruby bearings with gold settings, held by dark steel girders.
- Metal: physically based, with circular brushing and bevelled edges. Add real wear in the shader: cast grain, small dents, dirt in the hollows, bright worn edges and fine scratches. Brass, gold, blackened steel, blued steel.
- Metal must reflect the hall itself, not a made-up gradient: photograph the lit hall once from the middle with a cube camera, and use that as the reflection map.
- The walls are riveted steel plates with stains and seams. The ribs are I-beams with rows of hex bolts. The girders are cut open like a bridge, with bolted hubs. Screws are blued, slotted and set in gold.
- Rubies are deep red glass: dark in the middle, with light gathering at the rim.
- An adult in a hat and long coat and a child with a ponytail stand hand in hand on the floor, as silhouettes, to give scale. Their limbs must taper and bend like real ones.

The light
- A warm lamp and a cool lamp inside the hall, so the metal has shape and colour even in shadow.
- One sun outside the dial, with shadows. The numerals and the real hands block it.
- Real light beams: at half resolution, step along each view ray, check the sun's shadow map at each step, and add light scattering that is stronger towards the sun. Keep the haze low so the blacks stay deep. Dust is visible only where a beam hits it.
- Then contact shading, depth of field, bloom, fine grain, AgX tone mapping and a little extra contrast. Blacks must be black: no orange fog over everything.
- Four moods: Dawn, Day, Dusk, Night. Start with the one that fits the visitor's real clock. Night is blue outside and lamp-gold inside.

The walk (one pinned section, about 1500vh, smooth camera path)
1. "You are inside a watch." A round "Hold to wind" button with a progress ring. Winding tightens the spring, brings up the light and starts the wheels. The headline becomes "Now it's awake". Scrolling winds it too, so nobody gets stuck.
2. "One spring moves all of this": up beside the open barrel.
3. "This is the heartbeat": under the balance wheel. A "Stop time" button freezes the wheels and the dust in the air.
4. "Mind the wheel": fly between the spokes of the turning fourth wheel. Turn it with the scroll so a spoke never hits the camera.
5. "It's 14:32 out there": floor level, the two people in front of the huge dial, whose hands show the visitor's real time. Buttons change the light outside.
6. Fly into the glass, a flash of light, and out: a slow close-up of the turning tourbillon, then pull back: "All of that is 36 mm wide". The watch lies in a pool of light on a dark table.

The watch (the premium object at the end)
- An open-dial tourbillon in rose gold, drawn in millimetres. You look down through the dial at the machinery, about 3 mm deep.
- At 6 o'clock a tourbillon: balance wheel, blue hairspring, lever and escape wheel inside a polished three-armed cage that turns once a minute and shows the seconds. At 12 the mainspring barrel, between them the gold wheels, all turning at the right speeds.
- Black-gold bridges with straight brushing or stripes on the faces and polished rose gold bevels on every edge. Rubies in gold settings, blued slotted screws.
- A ring of deep lacquer (black, blue, green, wine or silver) with applied, solid gold Roman numerals and glowing dots. Gold hands with a pale glowing centre.
- Case: a thin polished bezel, a brushed step, a finely fluted band, slim lugs, a fluted crown with a ruby in the end. Rose gold or platinum.
- Alligator strap: large square scales in the middle, small ones at the edges, fine stitching.
- Light it like a jeweller's window: dark walls, one tall window and one soft lamp to reflect, so the gold has bright and dark bands.

After the walk
- "Take one with you": choose dial, case and strap from large round swatches, each group showing the name of the current choice in big letters. The heading and engraving are on the left, the watch in the middle, the choices, price and "Ask for this one" on the right. The room takes a colour that suits the dial. Turn the watch over and engrave your own words on the back. The price updates.
- "Still there at 3 a.m.": the lights go out, the hands, hour dots and seconds pointer glow, and there is a short form that says clearly it is a demo.

Type. Bodoni Moda, very large and tight, for headlines. Hanken Grotesk for everything else. Cream on near-black, one ruby red. The opening line fills the full width at the very bottom of the screen, so the machine stays visible above it. Later lines are two short rows at the bottom, except "Mind the wheel", which fills the screen. Actions are large round buttons opposite the text.

Sound (off until asked). Made in code: heavy metal knocks in a long echo while inside, a tiny quick tick once outside.

Quality
- Aim for 60 frames a second: share one compiled shader between metals with the same finish, merge everything that doesn't move, skip sun shadows on faces turned away from it, lower the sharpness when frames run slow, and prepare the outside scene in small steps before it is needed.
- Phone, tablet and desktop. Keyboard control for everything, visible focus, reduced-motion support, and a readable page when 3D is not available.
- Look at screenshots of every scene on desktop and phone, and keep fixing until each one could be a film still.`,
  panchatatva: `Build a website for an architecture studio. The idea: the studio's logo is a floor plan. Take my logo, treat each of its shapes as a room, and let visitors walk through it. If I haven't given you a logo, ask me for one. The example below is a logo of five shapes on a golden curve: an arc, a circle, a triangle, a square and a rectangle, for wind, earth, fire, space and water.

Rules
- It must look like a photograph of a real place, never flat, illustrated or like a game.
- Say plainly on the page that this place is imagined from the logo and is not a built project.
- Use only facts and photographs I give you. Don't invent clients, awards, prices or contact details. List what is missing.

Tech. Next.js with a static export, TypeScript, plain three.js and custom shaders. No downloaded models or textures: the building, trees and materials are all made in code.

The place (one unit is one metre, drawn exactly on the logo's own geometry)
- Wind, the arc: a curved covered walk with a pierced brick screen on its outer side. Sun comes through and lays the pattern on the floor.
- Earth, the circle: a round lawn held by a stone seat, with a big old peepal tree in the middle.
- Fire, the triangle: a sunken terracotta court. Oil lamps in small arched niches cover the walls, with a fire bowl in the centre.
- Space, the square: a tall ochre room with no roof, holding one piece of sky.
- Water, the rectangle: a stepped tank that reflects the ochre wall.
- Red earth, boulders and low hills around it. Lime plaster, granite slabs, brick and terracotta, each with real wear.

The light
- One real sun with soft shadows that get blurrier further from what casts them.
- Work out the bounced light once with a small path tracer script, save it to a file, and blend it with the time of day. This is what makes it look real.
- A drawn sky with clouds and stars, light shafts through the screen, then depth of field, bloom, fine grain and film-like contrast.

The walk (one pinned canvas, about ten screens of scrolling)
1. The flat logo, seen from straight above. It rises into the building. "Five elements, one plan."
2. The camera comes down and enters. Morning in the wind walk, midday under the tree, dusk in the fire court, night in the open room, first light at the tank.
3. It rises back to the plan and the visitor takes over: pick a day and an hour, and the sun moves to its true position for the studio's city. Show its height, direction, sunrise and sunset.

Type. One variable font family with a width axis, such as Anek, in Latin and the local script. Each element's word behaves like the element: Wind is stretched wide, Earth is heavy and narrow, Fire gains weight as it lights, Space is thin and open, Water is mirrored in its own surface. Place each word differently on the screen.

The other pages
- A page for each real project, in that project's own colour, with one small 3D study of its best idea that the visitor can move. Mine: a lamp behind a brick screen that throws its pattern across the floor, and a wall of blue fluted panels cut by a wave that follows the pointer. Then the real photographs, each in a different place on the page.
- Approach: a sun plan that shows which walls get sun at any hour.
- Studio: the founders, and how the logo is drawn.
- Visit: a short form with clear errors.

Quality
- 60 frames a second on a laptop. Lower the sharpness when frames run slow, and stop drawing when nothing moves.
- Phones, tablets and short laptops. Keyboard control, visible focus, and still pictures of every scene for reduced motion and for browsers without WebGL.
- Look at screenshots of every scene on desktop and phone, and keep fixing until each one could pass as a photograph.`,
};
