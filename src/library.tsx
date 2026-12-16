import { createLibrary, defineComponent, type ComponentRenderProps } from '@openuidev/react-lang';
import type { ReactNode } from 'react';

import { handoffAction, skipAction } from '@/actions';
import { Actions, Button } from '@/cards/Actions';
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
import { BLOCK_RENDERERS } from '@/cards/blocks/renderers';
import { CardScope } from '@/context';
import {
  BLOCKS_COMPONENT_GROUPS,
  BLOCKS_COMPONENT_NAMES,
  BLOCKS_COMPONENTS,
  type BlocksComponentName,
} from '@/core/blockSpecs';
import type { ComponentName, PropsOf } from '@/core/specs';
import { useRevealed } from '@/sequence';

type Render = ComponentRenderProps<Record<string, unknown>>;

type Draw = (render: Render) => ReactNode;

/**
 * Pure: a component's props as its card takes them.
 *
 * @param render The renderer's props for the component.
 */
function of<N extends ComponentName>(render: Render) {
  return render.props as PropsOf<N>;
}

/**
 * Pure: a card's key in the program: its statement, else the component id
 * OpenUI gives a component written inside another one, else its name.
 *
 * @param render The renderer's props for the component.
 * @param name   The component's name.
 */
export function cardKey(render: Render, name: string): string {
  return render.statementId ?? render.bindSource?.()['data-openui-source'] ?? name;
}

/**
 * A card under its key, once its turn in the reply's reading order has
 * come; nothing before.
 *
 * @param props          The card's key and the card.
 * @param props.id       The card's key.
 * @param props.children The card.
 */
function Revealed({ id, children }: { id: string; children: ReactNode }) {
  return useRevealed(id) ? <CardScope id={id}>{children}</CardScope> : null;
}

/**
 * Pure: a component drawn under its key: the reply itself always, as it is
 * what reads the order; every card and layout once its turn has come.
 *
 * @param name     The component's name.
 * @param id       Its key.
 * @param children What it draws.
 */
function scoped(name: BlocksComponentName, id: string, children: ReactNode): ReactNode {
  return name === 'Reply' ? (
    <CardScope id={id}>{children}</CardScope>
  ) : (
    <Revealed id={id}>{children}</Revealed>
  );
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
  Tabs: ({ props, renderNode }) => <Tabs tabs={props['tabs']} renderNode={renderNode} />,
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
  Clients: (render) => <Clients card={of<'Clients'>(render)} />,
  Services: (render) => <Services card={of<'Services'>(render)} />,
  Product: (render) => <Product card={of<'Product'>(render)} />,
  Products: (render) => <Products card={of<'Products'>(render)} />,
  Redirect: (render) => <Redirect card={of<'Redirect'>(render)} />,
  Ready: (render) => <Ready card={of<'Ready'>(render)} />,
  Actions: ({ props, renderNode }) => <Actions nodes={props['buttons']} renderNode={renderNode} />,
  Button: (render) => <Button card={of<'Button'>(render)} />,
};

const ALL_RENDERERS: Record<BlocksComponentName, Draw> = { ...RENDERERS, ...BLOCK_RENDERERS };

/**
 * The OpenUI component library of ArTee's cards and building blocks, built
 * from the blocks list: the same names, props, order and groups as
 * `arteeBlocksCoreLibrary`, each with the React markup that draws it, under
 * its key in the program. Every card and layout of `arteeCoreLibrary` is in
 * it under the same name and props, so it draws today's programs and block
 * programs alike. Its two custom actions type the renderer's `onAction`; a
 * model is prompted with a core library, so they never reach its prompt.
 * Built once, as OpenUI parsers memoize by library.
 */
export const arteeLibrary = createLibrary({
  root: 'Reply',
  componentGroups: BLOCKS_COMPONENT_GROUPS,
  actions: [skipAction, handoffAction],
  components: BLOCKS_COMPONENT_NAMES.map((name) =>
    defineComponent({
      name,
      props: BLOCKS_COMPONENTS[name].props,
      description: BLOCKS_COMPONENTS[name].description,
      component: (render) => scoped(name, cardKey(render, name), ALL_RENDERERS[name](render)),
    }),
  ),
});

export type ArteeLibrary = typeof arteeLibrary;
