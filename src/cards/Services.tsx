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

import { useCardActions } from '../context.js';
import type { CardProps } from '../schemas.js';
import { Bare } from './Frame.js';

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
 * sends its name as the visitor's message.
 *
 * @param props      The card.
 * @param props.card The service lines.
 */
export function Services({ card }: { card: CardProps<'services'> }) {
  const { send } = useCardActions();
  const focus = card.focus ?? [];
  return (
    <Bare>
      <div className="aipwc-services" role="group" aria-label="Service lines">
        {card.items.map((item) => {
          const Icon = serviceIcon(item.name);
          const fits = focus.includes(item.name);
          return (
            <button
              key={item.name}
              type="button"
              className={`aipwc-service${fits ? ' is-focus' : ''}`}
              onClick={() => send(item.name)}
            >
              <Icon className="aipwc-service__icon" aria-hidden="true" />
              <span className="aipwc-service__name">{item.name}</span>
              <span className="aipwc-service__line">{item.line}</span>
              {fits && <span className="aipwc-service__fit">Fits what you told us</span>}
            </button>
          );
        })}
      </div>
    </Bare>
  );
}
