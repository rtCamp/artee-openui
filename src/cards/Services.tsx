import {
  ArrowRightLeft,
  Bot,
  Layers,
  LayoutTemplate,
  MessagesSquare,
  Sparkles,
  Workflow,
  type LucideIcon,
} from 'lucide-react';

import { Bare } from '@/cards/Frame';
import { DataCard, list } from '@/cards/shared';
import { useCardActions, useReadOnly } from '@/context';
import type { PropsOf } from '@/core/specs';

const ICONS: [RegExp, LucideIcon][] = [
  [/migrat|move/i, ArrowRightLeft],
  [/brand|language|multilingual|network/i, Layers],
  [/editor|page|block|design/i, LayoutTemplate],
  [/chat|assistant/i, MessagesSquare],
  [/admin|automat|operat/i, Bot],
  [/\berp(?:next)?\b|\bfrappe\b|\bbusiness apps?\b/i, Workflow],
];

/**
 * Pure: the icon a service tile shows, from the words in its name.
 *
 * @param name The service line's name.
 */
export function serviceIcon(name: string): LucideIcon {
  return ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? Sparkles;
}

/**
 * Our service lines as tiles, the ones that fit the visitor marked; a tile
 * sends its name through OpenUI's continue-conversation action, and is off
 * in a read-only chat. A skeleton while its Query loads.
 *
 * @param props      The card.
 * @param props.card The service lines, from their Query.
 */
export function Services({ card }: { card: PropsOf<'Services'> }) {
  const { send } = useCardActions();
  const readOnly = useReadOnly();
  const items = list(card.data?.items);
  const focus = list(card.data?.focus);
  return (
    <DataCard kind="services" empty={items.length === 0}>
      {() => (
        <Bare>
          <div className="artee-services" role="group" aria-label="Service lines">
            {items.map((item, index) => {
              const Icon = serviceIcon(item.name ?? '');
              const fits = focus.includes(item.name);
              return (
                <button
                  key={index}
                  type="button"
                  className={`artee-service${fits ? ' is-focus' : ''}`}
                  disabled={readOnly}
                  onClick={() => send(item.name)}
                >
                  <Icon className="artee-service__icon" aria-hidden="true" />
                  <span className="artee-service__name">{item.name}</span>
                  <span className="artee-service__line">{item.line}</span>
                  {fits && <span className="artee-service__fit">Fits what you told us</span>}
                </button>
              );
            })}
          </div>
        </Bare>
      )}
    </DataCard>
  );
}
