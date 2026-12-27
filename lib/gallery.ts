/* Everything on the gallery wall. Screens live in /images/gallery (1600x1000),
   with half-size copies in /images/gallery/s for the wall itself.
   Names, shops and numbers inside the dashboards are sample data. */
export type Tag = "3d" | "dash" | "web" | "phone";
export type Shot = { src: string; small: string; alt: string; tag: Tag };
export type Work = {
  id: string;
  name: string;
  what: string;
  line: string;
  group: "3d" | "product" | "website";
  href?: string; // the live website
  project?: string; // its page under /projects
  play?: string; // a site that runs inside the viewer
  shots: Shot[];
};
export type Screen = Shot & { work: Work; key: string };

const s = (file: string, tag: Tag, alt: string): Shot => ({
  src: `/images/gallery/${file}.webp`,
  small: `/images/gallery/s/${file}.webp`,
  tag,
  alt,
});
const site3d = (id: string, name: string, what: string, line: string, shots: [number, string][], project = true): Work => ({
  id, name, what, line,
  group: "3d",
  play: `/sites/${id}/index.html`,
  project: project ? id : undefined,
  shots: shots.map(([n, alt]) => s(`${id}-${n}`, "3d", alt)),
});

export const WORKS: Work[] = [
  site3d("fourthwheel", "Fourth Wheel", "Watchmaker, real-time 3D website", "You are standing inside a watch. Wind it up, walk between the wheels, then step out and hold it.", [
    [1, "Brass wheels turning inside a watch, with the title You are inside a watch"],
    [2, "The balance wheel and its blue spring up close"],
    [3, "Two people standing in front of a huge glowing clock face"],
    [4, "The finished rose gold watch, 36 mm wide"],
  ]),
  { ...site3d("panchatatva", "Panchatatva", "Architecture studio, real-time 3D website", "The studio's logo is a floor plan. Scroll and you walk through it, from morning wind to a court of lamps at dusk.", [
    [1, "The studio's logo built as a real place, seen from above"],
    [2, "Sunlight coming through a curved brick screen, with the word Wind"],
    [3, "A terracotta court lit by oil lamps at dusk, with the word Fire"],
    [4, "An ochre wall over a still tank, with the word Water"],
    [5, "Blue fluted panels in a café, cut by a glowing wave"],
  ]), play: "/sites/panchatatva" },
  site3d("leadline", "Leadline", "Deep-sea survey, real-time 3D website", "One long dive, from a grey morning sea to smoking vents at 2,400 metres, where sound draws the map.", [
    [1, "A yellow submersible floating on a grey sea"],
    [2, "The submersible's glass cabin under water at 26 metres"],
    [3, "Headlights on black smoker vents at 2,399 metres"],
    [4, "A sonar map of the sea floor in blue and green"],
  ]),
  site3d("nightjar", "Nightjar", "Private night flights, real-time 3D website", "One aircraft, eight people, one night. Leave New York in the rain and wake up in Lisbon.", [
    [1, "Rain on a cabin window before take-off"],
    [2, "City lights below the wing after take-off"],
    [3, "The jet flying above the clouds at night"],
    [5, "The jet arriving over the coast of Lisbon at sunrise"],
  ], false),
  site3d("space", "Space", "Satellite repair, real-time 3D website", "Scroll through a repair mission in orbit. A small tug finds a satellite, refuels it and brings it down.", [
    [1, "A repair tug flying above the Earth"],
    [2, "The tug closing in on a satellite"],
    [3, "The tug docked and refuelling the satellite"],
  ]),
  site3d("tarn", "Tarn", "Architecture studio, real-time 3D website", "Scroll and the roof comes off a lake house. Then you walk through it as the day turns to night.", [
    [1, "A lit house standing on a lake at dusk"],
    [2, "The house from above with its roof off, like a floor plan"],
    [3, "The kitchen and dining table inside the house"],
    [4, "The house at night with every lamp on"],
  ]),
  site3d("daylong", "Daylong", "Solar company, real-time 3D website", "Scrolling moves the sun over a house, from sunrise until the battery runs the lights.", [
    [1, "A timber house at sunrise with the title Put your roof to work"],
    [2, "Solar panels being fitted on the roof"],
    [3, "The panels in the afternoon sun"],
    [4, "The house at night, running on its battery"],
  ]),
  site3d("runout", "Runout", "Audio archive, real-time 3D website", "A needle drops, then you dive into the groove, where the damage is repaired and the crackle turns to music.", [
    [1, "A turntable playing in front of shelves of records"],
    [3, "Inside a record's groove, lit from the side"],
    [4, "Shelves full of records with the title Then nothing is lost on a shelf again"],
  ]),
  site3d("foolscap", "Foolscap", "AI paperwork, real-time 3D website", "A storm of paper turns into three neat stacks, and the AI catches a $540 mistake on the way.", [
    [1, "A storm of paper around the title Hand over the whole pile"],
    [2, "Hundreds of pages laid out flat in a grid"],
    [4, "The pages filed into three stacks"],
  ]),
  {
    id: "growthyari", name: "GrowthYari", what: "Voice AI hiring, employer and candidate dashboards", group: "product", project: "growthyari", href: "https://growth-yari-website.vercel.app",
    line: "Candidates talk to an AI customer. Employers see the evidence behind every score. I built the voice agent, both dashboards and the website.",
    shots: [
      s("growthyari-employer", "dash", "Employer dashboard: what is waiting, who to review and the hiring pipeline"),
      s("growthyari-candidate", "dash", "Candidate dashboard: 3 of 8 tasks done"),
      s("growthyari-site-1", "web", "Marketing website: Proof your next salesperson can sell"),
      s("growthyari-applicants", "dash", "Applicants table with a quick look panel"),
      s("growthyari-assessment", "dash", "The candidate's assessment, with a live voice call up next"),
      s("growthyari-phone", "phone", "Candidate and employer dashboards on a phone"),
      s("growthyari-dark", "dash", "Employer dashboard in dark mode"),
      s("growthyari-report", "dash", "A candidate's skills report"),
      s("growthyari-thesis", "dash", "A hiring thesis: which skills are essential, preferred or trainable"),
      s("growthyari-jobs", "dash", "Jobs page with applicants for each job"),
      s("growthyari-plan", "dash", "A seven-day practice plan"),
      s("growthyari-site-2", "web", "Marketing website: It lands in your dashboard"),
      s("growthyari-site-3", "web", "Marketing website: Every applicant leaves you evidence"),
    ],
  },
  {
    id: "munimji", name: "Munimji", what: "Voice ledger for shopkeepers, web and phone", group: "product", project: "munimji",
    line: "Say a sale, a purchase or a payment in Hindi, English or Hinglish, and it is written in the ledger.",
    shots: [
      s("munimji-ledger", "dash", "Ledger overview with sales, purchases and the voice entry panel"),
      s("munimji-phone", "phone", "Home, ledger and reports on a phone"),
      s("munimji-home", "dash", "Home screen with one large microphone button"),
      s("munimji-reports", "dash", "Reports: top products, stock running low and money to collect"),
      s("munimji-parties", "dash", "What each customer and supplier owes"),
    ],
  },
  {
    id: "chanakya", name: "Chanakya", what: "Members' card club, website and management dashboard", group: "product",
    line: "A website for the club, and the dashboard its staff use to run tables, applications and waiting lists.",
    shots: [
      s("chanakya-overview", "dash", "Staff overview with every table and its free seats"),
      s("chanakya-site-1", "web", "Website: The Art of the Long Game"),
      s("chanakya-tables", "dash", "Live tables with seats and waiting lists"),
      s("chanakya-site-2", "web", "Website: An evening in five chapters"),
      s("chanakya-applications", "dash", "Membership applications to review"),
    ],
  },
  {
    id: "dropdash", name: "DropDash", what: "CSV to dashboard, in the browser", group: "product", href: "https://drop-dash-chi.vercel.app",
    line: "Drop in a CSV and get a dashboard. The file never leaves your browser.",
    shots: [
      s("dropdash-1", "dash", "A dashboard made from a sales file"),
      s("dropdash-2", "dash", "Charts picked for each column"),
    ],
  },
  {
    id: "dashboard", name: "Dashboard Builder", what: "No-code dashboard builder", group: "product", project: "dashboard", href: "https://no-code-dashboard-builder-9ja4.vercel.app/",
    line: "Drag charts and tables onto a canvas, then export the dashboard as code you can ship.",
    shots: [
      s("dashboard-1", "dash", "The editor with a finance dashboard on the canvas"),
      s("dashboard-2", "dash", "Templates to start from"),
    ],
  },
  {
    id: "lpbuilder", name: "LP Builder", what: "No-code landing page builder", group: "product", project: "lpbuilder", href: "https://no-code-landing-page-builder.vercel.app/",
    line: "Edit a real-estate landing page by clicking on it, then download it as clean PHP.",
    shots: [
      s("lpbuilder-1", "web", "Launch a project landing page in an hour, not a day"),
      s("lpbuilder-2", "web", "Find and replace across a whole page"),
    ],
  },
  {
    id: "roomi", name: "Roomi", what: "Rooms and roommates marketplace", group: "product", project: "roomi", href: "https://roomiapp.com/",
    line: "Finds you a room and someone to share it with. Built at Mono.",
    shots: [s("roomi-1", "web", "Home page: Rent rooms. Find roommates.")],
  },
  {
    id: "tipriyo", name: "Tipriyo", what: "AI virtual staging and 3D furniture", group: "product", project: "tipriyo", href: "https://www.tipriyo.ai/",
    line: "Furnishes empty rooms and turns furniture photos into 3D models.",
    shots: [
      s("tipriyo-1", "web", "Transform furniture photos into 3D models"),
      s("tipriyo-2", "web", "A gallery of furniture made with it"),
    ],
  },
  {
    id: "webpforge", name: "WebP Forge", what: "Image converter", group: "product", project: "webpforge", href: "https://image-converter-beryl-chi.vercel.app/",
    line: "Converts and compresses a batch of images without leaving the browser.",
    shots: [s("webpforge-1", "dash", "The converter's dark blue workspace")],
  },
  {
    id: "reamor", name: "Reamor UI", what: "Animation library for React", group: "product", project: "reamor", href: "https://reamor-ui.vercel.app/",
    line: "Parallax, text and image animations you can copy into a React app.",
    shots: [s("reamor-1", "web", "Home page: Unlock Creative Potential")],
  },
  {
    id: "notlike", name: "Notlike", what: "Branding agency website", group: "website", href: "https://branding-pink.vercel.app",
    line: "A website for an agency that builds brands around one true story.",
    shots: [
      s("notlike-1", "web", "A concrete arch in a desert under the opening headline"),
      s("notlike-2", "web", "Seen wherever people look"),
      s("notlike-4", "web", "Most brands sound like the other fifty-five"),
      s("notlike-3", "web", "A case study for a clear aligner brand"),
    ],
  },
  {
    id: "areion", name: "Areion", what: "Logistics company website", group: "website", href: "https://areion-logistic.vercel.app",
    line: "Follow one load from the dock to the door as you scroll.",
    shots: [
      s("areion-1", "web", "A container port from above"),
      s("areion-2", "web", "A drawn truck driving through a city"),
      s("areion-3", "web", "Trucks and containers in a sideways gallery"),
    ],
  },
  {
    id: "mapledrive", name: "Maple Drive", what: "Executive search website", group: "website", project: "mapledrive", href: "https://mapledrive.com/",
    line: "A quiet, editorial website for a firm that finds executives. Built at Mono.",
    shots: [
      s("mapledrive-1", "web", "Family office and private capital executive search"),
      s("mapledrive-2", "web", "The firm's two markets"),
    ],
  },
  {
    id: "behealable", name: "BeHealable", what: "Wellness practitioners platform", group: "website",
    line: "Where people find holistic practitioners, retreats and workshops. Built at Mono.",
    shots: [
      s("behealable-1", "web", "Painted mountains at sunset behind the search"),
      s("behealable-phone", "phone", "Two home screens on a phone"),
    ],
  },
  {
    id: "luxehomes", name: "LuxeHomes", what: "Real estate website", group: "website", href: "https://real-estate-sigma-sage.vercel.app",
    line: "Listings and private viewings for high-end homes.",
    shots: [s("luxehomes-1", "web", "Find your place of serenity")],
  },
  {
    id: "markloft", name: "Markloft", what: "Marketing agency website", group: "website", href: "https://markloft.vercel.app",
    line: "A dark, glowing website for a growth marketing agency.",
    shots: [s("markloft-1", "web", "Build a brand that grows")],
  },
  {
    id: "aesthetics", name: "Aesthetics", what: "Dental laboratory website", group: "website", href: "https://dentist-landing-page-gold.vercel.app",
    line: "A landing page for a digital prosthetics lab.",
    shots: [s("aesthetics-1", "web", "Your reliable partner in the world of prosthetics")],
  },
  {
    id: "sitescript", name: "Sitescript", what: "Web agency website", group: "website", href: "https://site-script-official-website.vercel.app",
    line: "A plain white home page with a line-drawn workshop behind it.",
    shots: [s("sitescript-1", "web", "Design, develop, deliver")],
  },
];

export const SCREENS: Screen[] = WORKS.flatMap((work) => work.shots.map((shot) => ({ ...shot, work, key: shot.src })));

export const GROUPS: { id: Work["group"]; label: string }[] = [
  { id: "3d", label: "3D websites" },
  { id: "product", label: "Products and dashboards" },
  { id: "website", label: "Websites" },
];

export type Filter = "all" | Tag;
export const FILTERS: { id: Filter; label: string; title: string }[] = [
  { id: "all", label: "Everything", title: "Everything I’ve built" },
  { id: "3d", label: "3D websites", title: "3D websites" },
  { id: "dash", label: "Dashboards", title: "Dashboards" },
  { id: "web", label: "Websites", title: "Websites" },
  { id: "phone", label: "Phone", title: "On a phone" },
];
