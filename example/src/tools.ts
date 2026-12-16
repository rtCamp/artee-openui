import { TOOLS, type ArteeToolProvider, type ToolName } from '@rtcamp/artee-openui';

import { CASE_STUDIES, CLIENTS, PRODUCTS, READY, SERVICES } from '@/data';

const LATENCY = 700;

const REDIRECTS = [
  {
    name: 'rtCamp Careers',
    url: 'https://careers.rtcamp.com/',
    reason: 'Open roles, internships and how to apply to work at rtCamp.',
  },
];

const ANSWERS: { [N in ToolName]: (args: Record<string, unknown>) => unknown } = {
  case_studies: (args) => {
    const parsed = TOOLS.case_studies.args.safeParse(args);
    const asked = parsed.success ? parsed.data.items : [];
    return {
      items: asked.flatMap(({ id, metrics }) => {
        const found = CASE_STUDIES[id];
        return found === undefined ? [] : [{ ...found, metrics: metrics ?? found.metrics }];
      }),
    };
  },
  clients: (args) => {
    const industry = typeof args['industry'] === 'string' ? args['industry'] : '';
    return {
      title: 'Some of our clients',
      items: industry === '' ? CLIENTS : CLIENTS.filter((item) => item.industry === industry),
    };
  },
  services: () => ({ items: SERVICES }),
  products: () => ({ items: PRODUCTS }),
  product: (args) => {
    const name = typeof args['name'] === 'string' ? args['name'] : '';
    const found = PRODUCTS.find((item) => item.name === name);
    return found === undefined ? null : { ...found, features: [] };
  },
  redirect: (args) => REDIRECTS.find((item) => item.name === args['name']) ?? null,
  ready: () => READY,
  quote: () => null,
  reading: () => ({ items: [] }),
};

/**
 * Waits a while, as a real tool call would, so the cards show their
 * skeletons first.
 *
 * @param ms How long to wait, in milliseconds.
 */
function later(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * The demo's tool provider: the same shape as `arteeToolProvider`, one
 * function per data tool, answered locally after a short delay instead of
 * over HTTP.
 */
export function demoTools(): ArteeToolProvider {
  const entries = Object.entries(ANSWERS).map(
    ([name, answer]) =>
      [
        name,
        async (args: Record<string, unknown>) => {
          await later(LATENCY);
          return answer(args);
        },
      ] as const,
  );
  return Object.fromEntries(entries) as ArteeToolProvider;
}
