export const READINESS_TEXT =
  "A short check shows how ready your team is for a move to WordPress. Answer each question Yes, Partly or No, and I'll score it.";

export const READINESS_PROGRAM = [
  'root = Reply([check])',
  'checkData = Query("ready", {title: "WordPress migration readiness"}, null)',
  'check = Ready(checkData)',
].join('\n');

export const CLIENTS_TEXT =
  'Here are some of the teams we have moved to WordPress. Filter the wall by industry, open a story, or ask how a move like theirs would work for you.';

export const CLIENTS_PROGRAM = [
  'root = Reply([work, acts, follow])',
  '$industry = ""',
  'wall = Query("clients", {industry: $industry}, {items: []})',
  'found = Query("case_studies", {items: [{id: "dealertrack-aem-wordpress-migration", metrics: [{value: "50%", label: "faster landing page go-live"}]}, {id: "fleetnet-americas-online-presence-a-drupal-to-wordpress-migration-success-story", metrics: [{value: "2x", label: "speed"}]}]}, {items: []})',
  'work = Tabs([{label: "Clients", children: [clients]}, {label: "Results", children: [Row([stats, flow])]}, {label: "Stories", children: [cases]}])',
  'clients = Clients(wall, $industry)',
  'stats = Stats("What the moves delivered", [{value: "50%", label: "faster landing page go-live"}, {value: "28", label: "regional sites consolidated"}, {value: "2x", label: "better Core Web Vitals"}])',
  'flow = Flow("How a move runs", [{name: "Discovery", detail: "Map content, templates and integrations."}, {name: "Blocks", detail: "Build the block library editors use."}, {name: "Migration", detail: "Move content with automated scripts."}, {name: "Launch", detail: "Cut over with near-zero downtime."}], 2)',
  'cases = Cases(found)',
  'acts = Actions([Button("Automotive clients", @Set($industry, "Automotive")), Button("Every client", @Reset($industry)), Button("Read the Dealertrack story", @OpenUrl("https://rtcamp.com/case-studies/dealertrack-aem-wordpress-migration/"), "primary"), Button("Ask about a move like theirs", @ToAssistant("How long would a migration take?"))])',
  'follow = Follow(["Why should I move from AEM to WordPress?", "What products have you built?"])',
].join('\n');

export const FALLBACK_TEXT =
  'This demo replays recorded replies, so this is as far as this thread goes. Pick a question to keep exploring.';
