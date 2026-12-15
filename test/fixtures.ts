export const PROGRAM = [
  'root = Reply([intro, work, asked, follow])',
  'intro = Section("How we work", [Row([points, flow])])',
  'points = KeyPoints("Why it works", [{lead: "Plan", detail: "We plan the move first."}])',
  'flow = Flow(null, [{name: "Audit"}, {name: "Move"}], 1)',
  'work = Tabs([{label: "Proof", children: [cases]}, {label: "Clients", children: [clients]}])',
  'found = Query("case_studies", {items: [{id: "c1"}]}, {items: []})',
  'cases = Cases(found)',
  'wall = Query("clients", {industry: $industry}, {items: []})',
  'clients = Clients(wall, $industry)',
  'asked = Ask("Which platform runs your site?", "one", "platform", ["WordPress", "Another CMS"])',
  'follow = Follow(["How long does a move take?"])',
].join('\n');

export const CASES = {
  items: [
    {
      url: 'https://example.com/work/news/',
      title: 'A newsroom on one platform',
      client: 'Example News',
      industry: 'Media',
      metrics: [{ value: '40', label: 'sites merged' }],
    },
  ],
};

export const LEGACY = [
  {
    kind: 'compare',
    title: 'Two platforms',
    columns: ['Platform A', 'Platform B'],
    rows: [{ label: 'Licence', values: ['Annual', 'Open source'] }],
    highlight: 1,
  },
  {
    kind: 'ask',
    id: 'q1',
    question: 'Which platform runs your site?',
    style: 'single',
    options: [
      { id: 'o1', label: 'WordPress' },
      { id: 'o2', label: 'Another CMS' },
    ],
  },
  { kind: 'quote', text: 'They moved us in a week.', name: 'Sam Lee', url: '' },
  {
    kind: 'range',
    id: 'g1',
    question: 'How many sites?',
    min: 1,
    max: 50,
    step: 1,
    value: 5,
    unit: 'sites',
    unit_one: 'site',
  },
  { kind: 'suggestions', items: [{ label: 'How long does it take?' }] },
  { kind: 'handoff', id: 'h1', rows: [{ label: 'Project', value: 'A move' }], invite: false },
  { kind: 'pattern', pattern: 'hero', data: {} },
];
