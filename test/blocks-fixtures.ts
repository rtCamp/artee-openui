export const BLOCKS_PROGRAM = [
  'root = Reply([intro, grid, note])',
  'intro = Heading("What a faster site takes", "Plan", "l")',
  'grid = Grid([speed, safety], 2)',
  'speed = Panel([s1, m1, l1], "Speed", "Performance", "accent")',
  's1 = Stat("2.1s", "Largest paint", "Down from 4.8s", "gauge", "down")',
  'm1 = Meter("Core Web Vitals passed", 92, "Field data")',
  'l1 = List(["Edge cache", "Image CDN"], "check")',
  'safety = Panel([f1, facts, b1, d1, t1, kp], "Safety", null, "dark")',
  'f1 = Feature("shield", "Hardened", "Least-privilege roles.")',
  'facts = Facts([{label: "Uptime", value: "99.99%"}])',
  'b1 = Badge("Audited", "success")',
  'd1 = Divider()',
  't1 = Text("Reviewed every quarter.", "muted")',
  'kp = KeyPoints(null, [{lead: "Plan", detail: "We plan the move first."}])',
  'note = Callout("Next step", "Book an audit.", "info", "calendar")',
].join('\n');

export const MORE_BLOCKS = ['Hero', 'Steps', 'Accordion', 'ProsCons', 'Bars'];

export const MORE_PROGRAM = [
  'root = Reply([hero, grid, faq])',
  'hero = Hero("A faster site in six weeks", "We audit, fix and prove it.", "Plan", "dark")',
  'grid = Grid([how, gains])',
  'how = Panel([steps], "How it runs")',
  'steps = Steps([{title: "Audit", text: "We measure first."}, {title: "Fix"}, {title: "Prove"}], "row")',
  'gains = Panel([bars, pc], "What changes", null, "soft")',
  'bars = Bars([{label: "Pages passing", value: 60, display: "3 of 5"}, {label: "Cache hits", value: 92}], "Before launch")',
  'pc = ProsCons(["Faster pages", "Lower hosting"], ["A short freeze"], "Gains", "Costs")',
  'faq = Accordion([{title: "How long?", text: "Six weeks."}, {title: "Who runs it?", text: "Our team with yours."}])',
].join('\n');
