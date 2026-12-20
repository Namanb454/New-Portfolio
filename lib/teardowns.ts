/* One teardown per project: the stages of its workflow and a timeline of
   events (one clock drives everything, after the Teardown skill). Sample runs
   are illustrative; the facts strip holds only real, sourced numbers. */

export type Glyph =
  | "mic"
  | "waveText"
  | "spark"
  | "textWave"
  | "bars"
  | "layers"
  | "sliders"
  | "search"
  | "code"
  | "form"
  | "grid"
  | "cursor"
  | "chat"
  | "db"
  | "bell"
  | "home"
  | "shield"
  | "check"
  | "globe"
  | "upload"
  | "scan"
  | "image"
  | "gauge"
  | "download"
  | "file";

export type TStage = { label: string; tech: string; what: string; glyph: Glyph };

/* flow: which edge carries packets while this event holds.
   "next" (default) = to the following stage, "loop"/"side" = the extra arcs. */
export type TEvent = {
  t: number;
  stage: number;
  status?: string;
  log?: { who?: string; text: string };
  payload?: string;
  flow?: "next" | "loop" | "side" | "none";
};

export type TOutput = {
  title: string;
  kind: "bars" | "checklist";
  items: { label: string; value?: string; score?: number; at: number; ev?: number }[];
  total?: string;
  done: { at: number; text: string };
  pending: string;
};

export type Teardown = {
  title: string;
  intro: string;
  note: string;
  stages: TStage[];
  loop?: { from: number; to: number; label: string };
  side?: { from: number; to: number; label: string };
  events: TEvent[];
  duration: number;
  logTitle: string;
  output: TOutput;
  facts: [string, string][];
};

/* ---------- GrowthYari ---------- */

const GY_TURNS: { t: number; who: "Agent" | "Candidate"; lang: string; text: string }[] = [
  { t: 0, who: "Agent", lang: "English", text: "Hi, I'm Priya from Northwind Supplies. You wanted to talk about switching vendors?" },
  { t: 6, who: "Candidate", lang: "English", text: "Yes. I saw your bulk pricing and want to understand delivery timelines." },
  { t: 13, who: "Agent", lang: "Hinglish", text: "Delivery abhi thoda slow hai. Why should I trust a new supplier?" },
  { t: 20, who: "Candidate", lang: "Hinglish", text: "Fair point. Hum pehle do hafte ka pilot kar sakte hain, no lock-in." },
  { t: 28, who: "Agent", lang: "Hindi", text: "Pilot ke baad price kya rahega?" },
  { t: 34, who: "Candidate", lang: "Hindi", text: "Wahi rate rahega, aur volume badhne par discount bhi milega." },
  { t: 41, who: "Agent", lang: "English", text: "Okay. Send me a proposal by Friday." },
];
const GY_CALL_END = 48;
const GY_RUBRIC = [
  { label: "Rapport", score: 8, ev: 1 },
  { label: "Discovery", score: 7, ev: 1 },
  { label: "Objection handling", score: 9, ev: 3 },
  { label: "Value framing", score: 7, ev: 5 },
  { label: "Clarity", score: 8, ev: 3 },
  { label: "Confidence", score: 7, ev: 5 },
  { label: "Next steps", score: 9, ev: 5 },
  { label: "Language fit", score: 8, ev: 3 },
];

const gyEvents: TEvent[] = [];
GY_TURNS.forEach((tu, i) => {
  const end = GY_TURNS[i + 1]?.t ?? GY_CALL_END;
  const status = `Live call · ${tu.lang}`;
  const heard = `${tu.lang.toLowerCase()} › ${tu.text}`;
  if (tu.who === "Agent") {
    gyEvents.push({ t: tu.t, stage: 3, status, payload: heard, flow: "loop" });
    gyEvents.push({ t: tu.t + 0.6, stage: 0, status, log: { who: "Agent", text: tu.text }, flow: "none" });
  } else {
    gyEvents.push({ t: tu.t, stage: 0, status, log: { who: "Candidate", text: tu.text } });
    gyEvents.push({ t: end - 2.6, stage: 1, status, payload: heard });
    gyEvents.push({ t: end - 1.8, stage: 2, status, payload: "Persona: procurement manager (sample) · deciding the next line…" });
    gyEvents.push({ t: end - 0.8, stage: 3, status, payload: "Synthesising the agent's reply", flow: "loop" });
  }
});
GY_RUBRIC.forEach((d, k) => {
  gyEvents.push({
    t: GY_CALL_END + k * 1.4,
    stage: 4,
    status: "Scoring the call",
    payload: `{ "dimension": "${d.label}", "score": ${d.score}, "evidence": ["turn ${d.ev + 1}"] }`,
    flow: "side",
  });
});
gyEvents.push({ t: 62, stage: 4, status: "Report ready", payload: "Evidence-linked scorecard and a 7-day improvement plan", flow: "none" });

const growthyari: Teardown = {
  title: "Take apart the voice pipeline",
  intro: "A sample role-play assessment, running live. Press a stage to open it up, or leave it and it tours itself.",
  note: "sample call · illustrative",
  stages: [
    { label: "Candidate", tech: "Browser mic + speaker", what: "Streams the candidate's voice in and plays the agent's reply back, in real time.", glyph: "mic" },
    { label: "Speech-to-text", tech: "Sarvam STT", what: "Transcribes English, Hindi and Hinglish while the candidate is still speaking.", glyph: "waveText" },
    { label: "Role-play agent", tech: "LLM", what: "Plays the buyer: holds the persona, reads the transcript and decides what to say next.", glyph: "spark" },
    { label: "Text-to-speech", tech: "Sarvam TTS", what: "Turns the agent's reply into a natural voice for the candidate.", glyph: "textWave" },
    { label: "Scoring", tech: "Gemini · JSON schema", what: "After the call, scores 8 rubric dimensions and links every score to the transcript lines behind it.", glyph: "bars" },
  ],
  loop: { from: 3, to: 0, label: "VOICE REPLY" },
  side: { from: 1, to: 4, label: "TRANSCRIPT" },
  events: gyEvents,
  duration: 72,
  logTitle: "Transcript",
  output: {
    title: "Scorecard",
    kind: "bars",
    items: GY_RUBRIC.map((d, k) => ({ label: d.label, score: d.score, ev: d.ev, at: GY_CALL_END + k * 1.4 })),
    total: "7.9 / 10",
    done: { at: 62, text: "Evidence-linked report and a 7-day improvement plan, ready." },
    pending: "Report builds after the call.",
  },
  facts: [
    ["Languages", "English, Hindi, Hinglish"],
    ["Rubric", "8 dimensions, evidence-linked"],
    ["Cost", "≈ Rs 35–50 per assessment"],
    ["Traction", "25+ assessments, 4 companies"],
  ],
};

/* ---------- LP Builder ---------- */

const lpbuilder: Teardown = {
  title: "Take apart a campaign launch",
  intro: "From a proven theme to a live page capturing leads, with no developer and no build step.",
  note: "sample campaign · illustrative",
  stages: [
    { label: "Theme", tech: "Proven themes", what: "Start from a tested real-estate theme with every section already laid out.", glyph: "layers" },
    { label: "Visual editor", tech: "Three-pane editor", what: "Edit every text, image, list, icon, colour and font; fields are generated from each section.", glyph: "sliders" },
    { label: "Find & Replace", tech: "Case-preserving", what: "Duplicate a finished page and swap the project name everywhere at once, with one-step undo.", glyph: "search" },
    { label: "PHP export", tech: "index · thankyou · privacy", what: "One renderer for canvas, preview and export: a folder of plain PHP that drops into the server.", glyph: "code" },
    { label: "Lead capture", tech: "Email + database", what: "Forms validate on client and server and route leads to email and the database, with a JSON fallback.", glyph: "form" },
  ],
  events: [
    { t: 0, stage: 0, status: "Building a campaign page", log: { text: "Picked the Prestige theme for a new project page" }, payload: "sections: hero, overview, pricing, amenities, gallery, location, FAQs" },
    { t: 4, stage: 1, log: { text: "Edited the hero title, accent and palette" }, payload: "Hero › Title: “Timeless living, redefined.” · font: Cormorant Garamond" },
    { t: 9, stage: 1, log: { text: "Set pricing: 3 BHK Premium, ₹ 2.4 Cr onwards" }, payload: "Pricing › Configuration: 3 BHK Premium · Price: ₹ 2.4 Cr onwards" },
    { t: 13, stage: 2, log: { text: "Reused a finished page: Infinia → Altura" }, payload: "7 occurrences · 1 undo step · links, IDs and numbers untouched" },
    { t: 18, stage: 3, status: "Exporting", log: { text: "Exported prestige-velachery.zip" }, payload: "index.php ✓ php -l · thankyou.php ✓ · privacy-policy.php ✓ · images rewritten" },
    { t: 23, stage: 4, status: "Live · capturing leads", log: { text: "New lead with UTM and GCLID context" }, payload: "→ emailed · DB insert · Meta Lead · gtag ✓" },
  ],
  duration: 30,
  logTitle: "Activity",
  output: {
    title: "Launch checklist",
    kind: "checklist",
    items: [
      { label: "Theme picked", at: 0, ev: 0 },
      { label: "Content edited", at: 4, ev: 1 },
      { label: "Bulk replace done", at: 13, ev: 3 },
      { label: "Every file passes php -l", at: 18, ev: 4 },
      { label: "Leads reach email and database", at: 23, ev: 5 },
    ],
    done: { at: 25, text: "Ready to upload: no developer, no build step." },
    pending: "Checks off as the page comes together.",
  },
  facts: [
    ["Export", "Plain PHP, no build step"],
    ["Speed", "97 mobile Lighthouse score"],
    ["Tracking", "Google Ads, Meta, Taboola"],
    ["Leads", "Email + database, JSON fallback"],
  ],
};

/* ---------- Dashboard Builder ---------- */

const dashboard: Teardown = {
  title: "Take apart a dashboard build",
  intro: "Drag components onto a canvas, steer them in plain language, and export the result as code.",
  note: "sample build · illustrative",
  stages: [
    { label: "Workspace", tech: "10+ nested pages", what: "A workspace holds nested pages, each its own dashboard.", glyph: "layers" },
    { label: "Components", tech: "20+ configurable", what: "Charts, stat cards, tables and more, each configurable from the side panel.", glyph: "grid" },
    { label: "Canvas", tech: "Drag and drop", what: "Place and resize components on a grid; state lives in a Zustand store.", glyph: "cursor" },
    { label: "AI chatbot", tech: "Natural-language control", what: "Describe a change and the chatbot edits the components for you.", glyph: "chat" },
    { label: "Code export", tech: "Clean code", what: "Export the finished dashboard as production-ready code.", glyph: "code" },
  ],
  events: [
    { t: 0, stage: 0, status: "Building a dashboard", log: { text: "Opened workspace Finance › page Overview" }, payload: "workspace: Finance · pages: Overview, Cards, Payments…" },
    { t: 4, stage: 1, log: { text: "Picked a bar chart and four stat cards" }, payload: "StatCard ×4 · BarChart · PieChart · Table" },
    { t: 8, stage: 2, log: { text: "Dragged the bar chart into the grid" }, payload: "BarChart → row 2, cols 1–8 · data: monthly spend" },
    { t: 13, stage: 3, status: "AI editing", log: { who: "You", text: "Make the chart weekly and add a pie of categories" }, payload: "BarChart.interval = 'week' · + PieChart(categories)" },
    { t: 19, stage: 4, status: "Exporting", log: { text: "Exported the dashboard as code" }, payload: "React + TypeScript · Zustand store · Tailwind CSS" },
  ],
  duration: 26,
  logTitle: "Activity",
  output: {
    title: "Build checklist",
    kind: "checklist",
    items: [
      { label: "Workspace ready", at: 0, ev: 0 },
      { label: "Components placed", at: 8, ev: 2 },
      { label: "AI edits applied", at: 13, ev: 3 },
      { label: "Code exported", at: 19, ev: 4 },
    ],
    done: { at: 21, text: "Dashboard shipped as code." },
    pending: "Checks off as the dashboard comes together.",
  },
  facts: [
    ["Components", "20+ configurable"],
    ["Pages", "10+ nested per workspace"],
    ["AI", "Chatbot for natural-language control"],
    ["Impact", "Build time cut by 60%"],
  ],
};

/* ---------- Munimji ---------- */

const munimji: Teardown = {
  title: "Take apart a spoken ledger entry",
  intro: "A shopkeeper speaks; the entry lands in the ledger with a running balance, and reminders follow.",
  note: "sample entries · illustrative",
  stages: [
    { label: "Shopkeeper", tech: "Voice input", what: "Speak an entry the way you would say it at the counter.", glyph: "mic" },
    { label: "Speech-to-text", tech: "Hindi · English · Hinglish", what: "Transcribes the spoken entry in any of the three.", glyph: "waveText" },
    { label: "LLM + tools", tech: "Tool calling", what: "Parses the sentence into a structured transaction: party, amount, credit or debit, date.", glyph: "spark" },
    { label: "Ledger", tech: "PostgreSQL", what: "Stores the entry and keeps a running balance per customer.", glyph: "db" },
    { label: "Reminders", tech: "Dues & payments", what: "Tracks what each customer owes and sends payment reminders.", glyph: "bell" },
  ],
  events: [
    { t: 0, stage: 0, status: "Listening", log: { who: "Shopkeeper", text: "Ramesh ko 500 rupaye udhaar diye" } },
    { t: 3, stage: 1, payload: "hi › ramesh ko 500 rupaye udhaar diye" },
    { t: 5, stage: 2, status: "Parsing", payload: 'add_entry({ party: "Ramesh", amount: 500, type: "credit", date: "today" })' },
    { t: 8, stage: 3, status: "Saved", log: { text: "Credit entry saved; balance updated" }, payload: "Ramesh · balance due ₹ 1,700", flow: "none" },
    { t: 12, stage: 0, status: "Listening", log: { who: "Shopkeeper", text: "Sunita ne 1200 de diye" } },
    { t: 15, stage: 1, payload: "hi › sunita ne 1200 de diye" },
    { t: 17, stage: 2, status: "Parsing", payload: 'add_entry({ party: "Sunita", amount: 1200, type: "debit", date: "today" })' },
    { t: 20, stage: 3, status: "Saved", log: { text: "Payment saved; Sunita is settled" }, payload: "Sunita · balance due ₹ 0" },
    { t: 24, stage: 4, status: "Reminding", log: { text: "Payment reminder queued for Ramesh" }, payload: "Ramesh · ₹ 1,700 due · reminder scheduled" },
  ],
  duration: 30,
  logTitle: "Spoken entries",
  output: {
    title: "Ledger",
    kind: "checklist",
    items: [
      { label: "Ramesh", value: "₹ 1,700 due", at: 8, ev: 1 },
      { label: "Sunita", value: "settled", at: 20, ev: 3 },
      { label: "Reminder sent to Ramesh", at: 24, ev: 4 },
    ],
    done: { at: 25, text: "Accounts kept without typing a word." },
    pending: "Fills in as entries are spoken.",
  },
  facts: [
    ["Input", "Spoken Hindi, English, Hinglish"],
    ["Parsing", "LLM with tool calling"],
    ["Storage", "PostgreSQL, running balances"],
    ["Status", "In progress"],
  ],
};

/* ---------- Roomi ---------- */

const roomi: Teardown = {
  title: "Take apart a room match",
  intro: "From an open room being posted to a seeker finding it, connecting and checking safety first.",
  note: "sample listing · illustrative",
  stages: [
    { label: "Post a room", tech: "Free listing", what: "Renters post open rooms you can't find anywhere else, for free.", glyph: "home" },
    { label: "Verify", tech: "Verified renters", what: "Profiles are verified, so seekers can filter to verified people only.", glyph: "shield" },
    { label: "Discover", tech: "Filters + map", what: "Search by price, urgency, layout, gender, verification, amenities and duration, on a list or a map.", glyph: "search" },
    { label: "Connect", tech: "Roommate match", what: "Seekers reach out to renters directly and start the conversation.", glyph: "chat" },
    { label: "Safety check", tech: "Safety Check", what: "Request a Safety Check before meeting a potential roommate.", glyph: "check" },
  ],
  events: [
    { t: 0, stage: 0, status: "New listing", log: { text: "Open room posted in Manhattan, $1,000 / mo" }, payload: "Entire room · Studio · Apartment · flexible move-in" },
    { t: 5, stage: 1, status: "Verifying", log: { text: "Renter profile verified" }, payload: "verification ✓ · roommate verification" },
    { t: 10, stage: 2, status: "Searching", log: { who: "Seeker", text: "Under $1,200, moving ASAP, verified only" }, payload: "price ≤ $1,200 · urgency: ASAP · verification: verified · map view" },
    { t: 15, stage: 3, status: "Matched", log: { text: "Seeker messaged the renter" }, payload: "match · conversation started" },
    { t: 20, stage: 4, status: "Safety first", log: { text: "Safety Check requested before the viewing" }, payload: "Safety Check requested" },
  ],
  duration: 26,
  logTitle: "Activity",
  output: {
    title: "Match progress",
    kind: "checklist",
    items: [
      { label: "Room listed", at: 0, ev: 0 },
      { label: "Renter verified", at: 5, ev: 1 },
      { label: "Found in search", at: 10, ev: 2 },
      { label: "Connected", at: 15, ev: 3 },
      { label: "Safety-checked", at: 20, ev: 4 },
    ],
    done: { at: 22, text: "A verified room, found without the stress." },
    pending: "Checks off as the match comes together.",
  },
  facts: [
    ["Filters", "Price, urgency, layout, gender, more"],
    ["Views", "List and map"],
    ["Trust", "Verification and Safety Check"],
    ["Built at", "Mono"],
  ],
};

/* ---------- Maple Drive ---------- */

const mapledrive: Teardown = {
  title: "Take apart the visitor journey",
  intro: "How the page walks a prospective client from positioning to a confidential inquiry.",
  note: "sample visit · illustrative",
  stages: [
    { label: "Positioning", tech: "Hero", what: "One line of positioning: executive search for private capital.", glyph: "globe" },
    { label: "Markets", tech: "Two practice areas", what: "Institutional asset management, and family office & private wealth.", glyph: "layers" },
    { label: "Difference", tech: "Four principles", what: "Network access, absolute discretion, honest assessment, selective partnership.", glyph: "shield" },
    { label: "Proof", tech: "Numbers", what: "The firm's own proof points, stated plainly.", glyph: "bars" },
    { label: "Inquiry", tech: "Delegate your search", what: "A single, quiet call to action that starts a confidential conversation.", glyph: "form" },
  ],
  events: [
    { t: 0, stage: 0, status: "Visitor arrives", log: { text: "Lands on “Executive Search for Private Capital”" }, payload: "Four decades of relationships · discretion · caliber" },
    { t: 5, stage: 1, status: "Reading", log: { text: "Finds the practice area that fits" }, payload: "Institutional asset management · Family office & private wealth" },
    { t: 10, stage: 2, log: { text: "Reads what makes the firm different" }, payload: "Network access · Absolute discretion · Honest assessment · Selective partnership" },
    { t: 15, stage: 3, log: { text: "Checks the proof points" }, payload: "Top 30 family offices · 6 markets · 95% retention at two years" },
    { t: 20, stage: 4, status: "Converted", log: { text: "Clicks “Delegate Your Search”" }, payload: "inquiry → senior partners" },
  ],
  duration: 26,
  logTitle: "Visitor journey",
  output: {
    title: "Journey",
    kind: "checklist",
    items: [
      { label: "Positioning understood", at: 0, ev: 0 },
      { label: "Right market found", at: 5, ev: 1 },
      { label: "Trust built", at: 10, ev: 2 },
      { label: "Proof checked", at: 15, ev: 3 },
      { label: "Inquiry sent", at: 20, ev: 4 },
    ],
    done: { at: 22, text: "A qualified inquiry, handled with discretion." },
    pending: "Checks off as the visitor reads.",
  },
  facts: [
    ["Type", "Marketing website"],
    ["Audience", "Institutions and family offices"],
    ["Proof", "Top 30 · 6 markets · 95% retention"],
    ["Built at", "Mono"],
  ],
};

/* ---------- Tipriyo ---------- */

const tipriyo: Teardown = {
  title: "Take apart a virtual staging",
  intro: "An empty room photo goes in; a staged, styled room comes out.",
  note: "sample room · illustrative",
  stages: [
    { label: "Upload", tech: "Room photo", what: "Start from a photo of the room as it is.", glyph: "upload" },
    { label: "Detect", tech: "Room & furniture", what: "Works out the room type and what is already in it.", glyph: "scan" },
    { label: "Style", tech: "7+ room types & styles", what: "Pick a room type and a design style.", glyph: "sliders" },
    { label: "AI staging", tech: "Generative AI", what: "Furnishes and styles the room to match the choice.", glyph: "spark" },
    { label: "Result", tech: "Staged render", what: "Compare before and after, then download.", glyph: "image" },
  ],
  events: [
    { t: 0, stage: 0, status: "New room", log: { text: "Uploaded an empty living room photo" }, payload: "living-room.jpg" },
    { t: 4, stage: 1, status: "Analysing", log: { text: "Detected an empty living room" }, payload: "room: living room · state: empty" },
    { t: 8, stage: 2, log: { text: "Chose a Scandinavian living room" }, payload: "room type: living · style: Scandinavian" },
    { t: 12, stage: 3, status: "Staging", log: { text: "Generating the staged room" }, payload: "placing sofa, rug, lamp and art…" },
    { t: 18, stage: 4, status: "Ready", log: { text: "Staged render ready to compare" }, payload: "before / after · download" },
  ],
  duration: 24,
  logTitle: "Activity",
  output: {
    title: "Staging",
    kind: "checklist",
    items: [
      { label: "Photo uploaded", at: 0, ev: 0 },
      { label: "Room detected", at: 4, ev: 1 },
      { label: "Style chosen", at: 8, ev: 2 },
      { label: "Room staged", at: 18, ev: 4 },
    ],
    done: { at: 20, text: "Staged for a fraction of the usual cost." },
    pending: "Checks off as the room is staged.",
  },
  facts: [
    ["Styles", "7+ room types and styles"],
    ["Speed", "Furniture to 3D in about 90 s"],
    ["Cost", "Up to 90% below traditional staging"],
    ["Role", "Design & development"],
  ],
};

/* ---------- WebP Forge ---------- */

const webpforge: Teardown = {
  title: "Take apart a batch conversion",
  intro: "Drop images in, set one quality target, convert in the browser and inspect the output.",
  note: "sample batch · illustrative",
  stages: [
    { label: "Drop files", tech: "Source assets", what: "Drop a batch of images straight into the browser.", glyph: "upload" },
    { label: "Config", tech: "ECO · BAL · PRO", what: "One global quality target, with presets for size, balance or fidelity.", glyph: "sliders" },
    { label: "Convert", tech: "Client-side", what: "Converts the selected images to WebP without uploading them anywhere.", glyph: "gauge" },
    { label: "Inspect", tech: "Spectral analyser", what: "Open any processed image and inspect it against the original.", glyph: "scan" },
    { label: "Download", tech: "WebP", what: "Take the optimised files with you.", glyph: "download" },
  ],
  events: [
    { t: 0, stage: 0, status: "Studio ready", log: { text: "Dropped 12 product photos" }, payload: "12 files · PNG, JPG" },
    { t: 4, stage: 1, status: "Configuring", log: { text: "Set global purity to 80%, preset BAL" }, payload: "purity: 80% · preset: BAL" },
    { t: 8, stage: 2, status: "Converting", log: { text: "Converting 12 selected" }, payload: "12 / 12 → WebP" },
    { t: 14, stage: 3, status: "Inspecting", log: { text: "Compared a processed image with its original" }, payload: "original ↔ WebP" },
    { t: 19, stage: 4, status: "Done", log: { text: "Downloaded the optimised WebP files" }, payload: "12 × .webp" },
  ],
  duration: 24,
  logTitle: "Activity",
  output: {
    title: "Batch",
    kind: "checklist",
    items: [
      { label: "Files dropped", at: 0, ev: 0 },
      { label: "Quality set", at: 4, ev: 1 },
      { label: "Converted to WebP", at: 8, ev: 2 },
      { label: "Output inspected", at: 14, ev: 3 },
      { label: "Downloaded", at: 19, ev: 4 },
    ],
    done: { at: 20, text: "Lighter images, never left the browser." },
    pending: "Checks off as the batch runs.",
  },
  facts: [
    ["Runs", "In the browser"],
    ["Presets", "ECO, BAL, PRO"],
    ["Output", "WebP"],
    ["Mode", "Batch conversion"],
  ],
};

/* ---------- Docu Gen ---------- */

const docugen: Teardown = {
  title: "Take apart a summary",
  intro: "A long document goes in; a structured summary comes out.",
  note: "sample document · illustrative",
  stages: [
    { label: "Upload", tech: "Document", what: "Bring in the document to process.", glyph: "file" },
    { label: "Extract", tech: "Text & structure", what: "Pulls out the text and its structure: headings, sections, tables.", glyph: "scan" },
    { label: "Understand", tech: "NLP + LLM", what: "Reads the content and finds what matters.", glyph: "spark" },
    { label: "Summarise", tech: "LLM", what: "Writes a summary that keeps the structure of the original.", glyph: "textWave" },
    { label: "Export", tech: "Ready to share", what: "Hands back the summary to read or share.", glyph: "download" },
  ],
  events: [
    { t: 0, stage: 0, status: "New document", log: { text: "Uploaded a 24-page report" }, payload: "report.pdf · 24 pages" },
    { t: 4, stage: 1, status: "Extracting", log: { text: "Extracted sections and headings" }, payload: "6 sections · headings · tables" },
    { t: 8, stage: 2, status: "Reading", log: { text: "Identified the key points" }, payload: "key points · decisions · open questions" },
    { t: 13, stage: 3, status: "Writing", log: { text: "Drafted a structured summary" }, payload: "summary · one paragraph per section" },
    { t: 18, stage: 4, status: "Done", log: { text: "Summary ready to share" }, payload: "summary ready" },
  ],
  duration: 24,
  logTitle: "Activity",
  output: {
    title: "Summary",
    kind: "checklist",
    items: [
      { label: "Document read", at: 0, ev: 0 },
      { label: "Structure extracted", at: 4, ev: 1 },
      { label: "Key points found", at: 8, ev: 2 },
      { label: "Summary written", at: 13, ev: 3 },
    ],
    done: { at: 19, text: "Hours of reading, down to minutes." },
    pending: "Checks off as the document is processed.",
  },
  facts: [
    ["Purpose", "Document processing & summarisation"],
    ["Stack", "LLMs, Node.js"],
    ["Status", "Shipped"],
    ["Year", "2026"],
  ],
};

/* ---------- Reamor UI ---------- */

const reamor: Teardown = {
  title: "Take apart a parallax scroll",
  intro: "How a scroll turns into layered motion, frame by frame.",
  note: "sample layers · illustrative",
  stages: [
    { label: "Install", tech: "Open source", what: "Add the library to a React project.", glyph: "download" },
    { label: "Layers", tech: "Parallax components", what: "Wrap the elements that should move as layers.", glyph: "layers" },
    { label: "Scroll", tech: "Scroll progress", what: "Reads how far each layer is through the viewport.", glyph: "cursor" },
    { label: "Offsets", tech: "Per-layer speed", what: "Turns progress into an offset for each layer at its own speed.", glyph: "gauge" },
    { label: "Render", tech: "GPU transforms", what: "Moves layers with transforms, so scrolling stays smooth.", glyph: "image" },
  ],
  events: [
    { t: 0, stage: 0, status: "Setting up", log: { text: "Added the library to a React app" }, payload: "React project" },
    { t: 4, stage: 1, log: { text: "Wrapped the hero in three layers" }, payload: "layer speeds: 0.2 · 0.5 · 0.8" },
    { t: 8, stage: 2, status: "Scrolling", log: { text: "Visitor scrolls the hero" }, payload: "progress: 0.42" },
    { t: 12, stage: 3, log: { text: "Computed an offset per layer" }, payload: "offsets: 17px · 42px · 67px" },
    { t: 16, stage: 4, status: "Smooth", log: { text: "Layers moved on the GPU" }, payload: "translate3d per layer" },
  ],
  duration: 22,
  logTitle: "Activity",
  output: {
    title: "Frame",
    kind: "checklist",
    items: [
      { label: "Layers registered", at: 4, ev: 1 },
      { label: "Scroll read", at: 8, ev: 2 },
      { label: "Offsets computed", at: 12, ev: 3 },
      { label: "Frame rendered", at: 16, ev: 4 },
    ],
    done: { at: 17, text: "Depth from a scroll, with minimal setup." },
    pending: "Checks off each frame.",
  },
  facts: [
    ["Type", "Open-source UI library"],
    ["For", "React"],
    ["Effect", "Parallax on scroll"],
    ["Role", "Creator"],
  ],
};

export const TEARDOWNS: Record<string, Teardown> = {
  growthyari,
  lpbuilder,
  dashboard,
  munimji,
  roomi,
  mapledrive,
  tipriyo,
  webpforge,
  docugen,
  reamor,
};
