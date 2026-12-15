export const compare = {
  kind: 'compare',
  title: 'AEM and WordPress',
  columns: ['Adobe Experience Manager', 'WordPress VIP'],
  rows: [{ label: 'Licence fees', values: ['Annual licence', 'Open source'] }],
  highlight: 1,
};

export const ask = {
  kind: 'ask',
  id: 'q1',
  question: 'Which platform does your website run on today?',
  style: 'single',
  about: 'platform',
  options: [
    { id: 'o1', label: 'WordPress' },
    { id: 'o2', label: 'Another CMS' },
  ],
};

export const handoff = {
  kind: 'handoff',
  id: 'h1',
  rows: [
    { label: 'Project', value: 'Move a news site to WordPress' },
    { label: 'Timeline', value: 'This quarter' },
  ],
};

export const CARDS = {
  clients: {
    kind: 'clients',
    title: 'Clients in media',
    items: [
      { name: 'Example News', url: 'https://example.com/case/news/', industry: 'Media' },
      { name: 'Example Labs', industry: 'Technology' },
    ],
  },
  meme: {
    kind: 'meme',
    top: 'When you ask for pizza',
    bottom: 'I only do spreadsheets',
    prop: 'sheet',
    pose: 'working',
  },
  services: {
    kind: 'services',
    items: [
      { name: 'Migrations', line: 'Move any site to WordPress.' },
      { name: 'Headless builds', line: 'Fast front ends on a WordPress back end.' },
    ],
    focus: ['Migrations'],
  },
  product: {
    kind: 'product',
    name: 'Example Video',
    promise: 'Video hosting for WordPress.',
    features: ['Video SEO', 'Adaptive streaming'],
    packaging: 'A WordPress plugin with a hosted service.',
    url: 'https://example.com/video/',
  },
  products: {
    kind: 'products',
    items: [
      { name: 'Example Video', promise: 'Video hosting.', url: 'https://example.com/video/' },
      { name: 'Example Forms', promise: 'Forms that convert.', url: 'https://example.com/forms/' },
    ],
  },
  redirect: {
    kind: 'redirect',
    name: 'Example Video',
    url: 'https://example.org/video/',
    reason: 'Pricing for the plugin lives on its own site.',
  },
  ready: {
    kind: 'ready',
    id: 'r1',
    question: 'How ready are you to move?',
    questions: [
      { text: 'Do you know which content moves?', weight: 2 },
      { text: 'Is there a launch date?', weight: 1 },
    ],
    bands: [
      { min: 70, label: 'Ready', meaning: 'You can start planning the move.' },
      { min: 0, label: 'Early', meaning: 'Start with a content audit.' },
    ],
  },
  range: {
    kind: 'range',
    id: 'g1',
    question: 'How many sites do you run?',
    min: 1,
    max: 50,
    step: 1,
    value: 5,
    unit: 'sites',
    unit_one: 'site',
  },
};
