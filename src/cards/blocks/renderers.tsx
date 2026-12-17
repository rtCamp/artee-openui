import type { ComponentRenderProps } from '@openuidev/react-lang';
import type { ReactNode } from 'react';

import { Grid, Panel } from '@/cards/blocks/Containers';
import { Bars, Callout, Facts, Feature, Meter, Stat } from '@/cards/blocks/Figures';
import { Accordion, Steps } from '@/cards/blocks/Sequences';
import { Badge, Divider, Heading, Hero, List, ProsCons, Text } from '@/cards/blocks/Words';
import type { BlockName, BlockPropsOf } from '@/core/blockSpecs';

type Render = ComponentRenderProps<Record<string, unknown>>;

/**
 * Pure: a block's props as its component takes them.
 *
 * @param render The renderer's props for the block.
 */
function of<N extends BlockName>(render: Render) {
  return render.props as BlockPropsOf<N>;
}

export const BLOCK_RENDERERS: Record<BlockName, (render: Render) => ReactNode> = {
  Panel: ({ props, renderNode }) => <Panel props={props} renderNode={renderNode} />,
  Grid: ({ props, renderNode }) => <Grid props={props} renderNode={renderNode} />,
  Heading: (render) => <Heading card={of<'Heading'>(render)} />,
  Text: (render) => <Text card={of<'Text'>(render)} />,
  Stat: (render) => <Stat card={of<'Stat'>(render)} />,
  Badge: (render) => <Badge card={of<'Badge'>(render)} />,
  Callout: (render) => <Callout card={of<'Callout'>(render)} />,
  List: (render) => <List card={of<'List'>(render)} />,
  Meter: (render) => <Meter card={of<'Meter'>(render)} />,
  Facts: (render) => <Facts card={of<'Facts'>(render)} />,
  Feature: (render) => <Feature card={of<'Feature'>(render)} />,
  Divider: () => <Divider />,
  Hero: (render) => <Hero card={of<'Hero'>(render)} />,
  Steps: (render) => <Steps card={of<'Steps'>(render)} />,
  Accordion: (render) => <Accordion card={of<'Accordion'>(render)} />,
  ProsCons: (render) => <ProsCons card={of<'ProsCons'>(render)} />,
  Bars: (render) => <Bars card={of<'Bars'>(render)} />,
};
