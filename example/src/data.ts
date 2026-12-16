import type { ToolResults } from '@rtcamp/artee-openui';

type CaseStudy = NonNullable<ToolResults['case_studies']>['items'][number];

type Client = NonNullable<ToolResults['clients']>['items'][number];

type Service = NonNullable<ToolResults['services']>['items'][number];

type Product = NonNullable<ToolResults['products']>['items'][number];

export const CASE_STUDIES: Record<string, CaseStudy> = {
  'dealertrack-aem-wordpress-migration': {
    url: 'https://rtcamp.com/case-studies/dealertrack-aem-wordpress-migration/',
    title: 'Migrating Dealertrack from AEM to WordPress',
    client: 'Dealertrack',
    industry: 'Automotive',
    summary:
      "By implementing a no-code page editing experience, rtCamp empowered the client marketing teams to take full control of the content pipeline, reducing landing pages' time-to-market by 50%.",
    metrics: [],
    match: 'Was on AEM',
  },
  'videojet-adobe-cq5-wordpress': {
    url: 'https://rtcamp.com/case-studies/videojet-adobe-cq5-wordpress/',
    title: 'Replatforming Videojet from Adobe CQ5 to WordPress VIP',
    client: 'Videojet',
    summary:
      'We consolidated 28 regional country websites with multilingual webpages to a WordPress multisite setup, integrated with a custom DAM.',
    metrics: [],
  },
  'pmc-sheknows-soaps-replatform-wordpress-vip': {
    url: 'https://rtcamp.com/case-studies/pmc-sheknows-soaps-replatform-wordpress-vip/',
    title: 'PMC’s SheKnows & Soaps Replatformed to WordPress VIP',
    client: 'Penske Media Corp',
    industry: 'Publication and Media',
    summary:
      'We worked with PMC to replatform their SheKnows & soaps sites with 79 million unique monthly visitors to the WordPress and VIP Go infrastructure.',
    metrics: [],
  },
  'fleetnet-americas-online-presence-a-drupal-to-wordpress-migration-success-story': {
    url: 'https://rtcamp.com/case-studies/fleetnet-americas-online-presence-a-drupal-to-wordpress-migration-success-story/',
    title: 'Drupal to WordPress Migration Success Story: FleetNet America',
    client: 'Cox Automotive',
    industry: 'Automotive',
    summary:
      'rtCamp migrated FleetNet from Drupal CMS to a WordPress VIP multisite environment and improved website Core Web Vitals by ~2X.',
    metrics: [],
  },
};

const STUDY = 'https://rtcamp.com/case-studies/';

const client = (name: string, industry: string, slug: string): Client => ({
  name,
  industry,
  url: `${STUDY}${slug}/`,
});

export const CLIENTS: Client[] = [
  client(
    'Penske Media Corp',
    'Publication and Media',
    'pmc-sheknows-soaps-replatform-wordpress-vip',
  ),
  client(
    'Cox Automotive',
    'Automotive',
    'fleetnet-americas-online-presence-a-drupal-to-wordpress-migration-success-story',
  ),
  client('Grist', 'Publication and Media', 'grist-managed-wordpress'),
  client(
    'Mortgage Bankers Association',
    'Publication and Media',
    'simplifying-newsletter-creation-for-mortgage-bankers-association-using-gutenberg',
  ),
  client(
    'Private Media',
    'Publication and Media',
    'scaling-multi-brand-publishing-for-private-media',
  ),
  client('OpenWeb', 'Publication and Media', 'openweb-decoupled-wordpress-gatsby'),
  client('Dealertrack', 'Automotive', 'dealertrack-aem-wordpress-migration'),
  client('Manheim', 'Automotive', 'aem-to-wordpress-migration-for-manheim'),
  client('VinSolutions', 'Automotive', 'migrating-vinsolutions-kentico-cms-to-wordpress-vip'),
  client('Nutrabay', 'eCommerce', 'nutrabay-scaling-woocommerce'),
  client('Rotimatic', 'eCommerce', 'rotimatic-ecommerce-preorder-fulfillment'),
  client("Waldo's Friends", 'Nonprofit', 'waldos-friends-decoupled-ecommerce'),
  client('AlphaTarget', 'Financial Services/FinTech', 'scaling-subscriptions-for-alphatarget'),
];

export const SERVICES: Service[] = [
  { name: 'Enterprise WordPress', line: 'Build, run and scale WordPress for enterprise teams.' },
  { name: 'Migrations to WordPress', line: 'Move from AEM, Sitecore, Drupal, Kentico or any CMS.' },
  {
    name: 'Multi-brand, multilingual, multi-location sites',
    line: 'Run many brands, languages and locations on one platform.',
  },
  {
    name: 'Editorial and page-building experiences',
    line: 'Editors build pages from approved blocks.',
  },
  {
    name: 'AI-led website administration',
    line: 'AI handles routine site tasks under your rules.',
  },
  { name: 'AI chatbots', line: 'Assistants like this one, built on your content.' },
];

export const PRODUCTS: Product[] = [
  {
    name: 'GoDAM',
    promise:
      'Host, stream and measure your video, images, audio and documents from the WordPress media library.',
    url: 'https://godam.io/',
  },
  {
    name: 'OnePress',
    promise:
      'Our open-source framework that turns WordPress Multisite into one governed platform for every brand.',
    url: 'https://rtcamp.com/onepress/',
  },
  {
    name: 'SnapWP',
    promise: 'Headless WordPress built on the WordPress frontend you already have.',
    url: 'https://rtcamp.com/snapwp/',
  },
  {
    name: 'Web Auditor',
    promise: 'One-click performance audits that show which fixes matter most.',
    url: 'https://rtcamp.com/blog/introducing-web-auditor/',
  },
  {
    name: 'EasyEngine',
    promise: 'A control panel to run WordPress on your own servers or WP Cloud.',
    url: 'https://easyengine.io/',
  },
];

export const READY: NonNullable<ToolResults['ready']> = {
  id: 'ready-wordpress-move',
  question: 'How ready is your team for a move to WordPress?',
  questions: [
    { text: 'Is there one owner for the move?', weight: 2 },
    { text: 'Do you know which content and templates come across?', weight: 2 },
    { text: 'Are your integrations (CRM, search, analytics) listed?', weight: 1 },
    { text: 'Is there a launch window?', weight: 1 },
  ],
  bands: [
    { min: 75, label: 'Ready to move', meaning: 'Start with discovery and a fixed plan.' },
    {
      min: 45,
      label: 'Ready with prep work',
      meaning: 'Close the gaps first: an owner and a content inventory.',
    },
    { min: 0, label: 'Early days', meaning: 'Begin with an audit of what you run today.' },
  ],
};
