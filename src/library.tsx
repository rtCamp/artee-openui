import { createLibrary, defineComponent, type ComponentRenderProps } from '@openuidev/react-lang';
import type { ReactNode } from 'react';

import { Ask, askId, Follow, Range } from '@/cards/Ask';
import { Cases } from '@/cards/Cases';
import { Clients } from '@/cards/Clients';
import { Handoff } from '@/cards/handoff/Handoff';
import { Reply, Row, Section, Stack, Tabs } from '@/cards/Layout';
import { Meme } from '@/cards/Meme';
import { Flow, Risks } from '@/cards/Plan';
import { Compare, KeyPoints, Stats, Timeline } from '@/cards/Points';
import { Product, Products, Redirect } from '@/cards/Products';
import { Quote, Reading } from '@/cards/Proof';
import { Ready } from '@/cards/Ready';
import { Services } from '@/cards/Services';
import { COMPONENT_NAMES, COMPONENTS, type ComponentName, type PropsOf } from '@/core/specs';

type Draw = (render: ComponentRenderProps<Record<string, unknown>>) => ReactNode;

/**
 * Pure: a component's props as its card takes them.
 *
 * @param render The renderer's props for the component.
 */
function of<N extends ComponentName>(render: ComponentRenderProps<Record<string, unknown>>) {
  return render.props as PropsOf<N>;
}

const RENDERERS: Record<ComponentName, Draw> = {
  Reply: ({ props, renderNode }) => <Reply nodes={props['children']} renderNode={renderNode} />,
  Stack: ({ props, renderNode }) => (
    <Stack nodes={props['children']} gap={props['gap']} renderNode={renderNode} />
  ),
  Row: ({ props, renderNode }) => <Row nodes={props['children']} renderNode={renderNode} />,
  Section: ({ props, renderNode }) => (
    <Section title={props['title']} nodes={props['children']} renderNode={renderNode} />
  ),
  Tabs: ({ props, renderNode, statementId }) => (
    <Tabs tabs={props['tabs']} at={statementId ?? 'tabs'} renderNode={renderNode} />
  ),
  KeyPoints: (render) => <KeyPoints card={of<'KeyPoints'>(render)} />,
  Timeline: (render) => <Timeline card={of<'Timeline'>(render)} />,
  Compare: (render) => <Compare card={of<'Compare'>(render)} />,
  Stats: (render) => <Stats card={of<'Stats'>(render)} />,
  Risks: (render) => <Risks card={of<'Risks'>(render)} />,
  Flow: (render) => <Flow card={of<'Flow'>(render)} />,
  Meme: (render) => <Meme card={of<'Meme'>(render)} />,
  Ask: (render) => (
    <Ask card={of<'Ask'>(render)} id={askId(of<'Ask'>(render), render.statementId)} />
  ),
  Range: () => <Range />,
  Follow: (render) => <Follow card={of<'Follow'>(render)} />,
  Handoff: (render) => (
    <Handoff
      card={of<'Handoff'>(render)}
      id={of<'Handoff'>(render).id ?? render.statementId ?? 'handoff'}
    />
  ),
  Cases: (render) => <Cases card={of<'Cases'>(render)} />,
  Quote: (render) => <Quote card={of<'Quote'>(render)} />,
  Reading: (render) => <Reading card={of<'Reading'>(render)} />,
  Clients: (render) => (
    <Clients card={of<'Clients'>(render)} at={render.statementId ?? 'clients'} />
  ),
  Services: (render) => <Services card={of<'Services'>(render)} />,
  Product: (render) => <Product card={of<'Product'>(render)} />,
  Products: (render) => <Products card={of<'Products'>(render)} />,
  Redirect: (render) => <Redirect card={of<'Redirect'>(render)} />,
  Ready: (render) => <Ready card={of<'Ready'>(render)} />,
};

/**
 * The OpenUI component library of ArTee's cards, built from the core list:
 * the same names, props and order as `arteeCoreLibrary`, each with the React
 * markup that draws it. Built once, as OpenUI parsers memoize by library.
 */
export const arteeLibrary = createLibrary({
  root: 'Reply',
  components: COMPONENT_NAMES.map((name) =>
    defineComponent({
      name,
      props: COMPONENTS[name].props,
      description: COMPONENTS[name].description,
      component: RENDERERS[name],
    }),
  ),
});

export type ArteeLibrary = typeof arteeLibrary;
