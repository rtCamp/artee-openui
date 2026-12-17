import {
  CircleCheck,
  Info,
  Minus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  TriangleExclamationPoint,
  type LucideIcon,
} from 'lucide-react';
import type { CSSProperties } from 'react';

import { pick, useBlockClass } from '@/cards/blocks/Containers';
import { blockIconOf } from '@/cards/blocks/icons';
import { list } from '@/cards/shared';
import type { BlockPropsOf } from '@/core/blockSpecs';

const TRENDS = ['up', 'down', 'flat'] as const;

const TREND_ICONS: Record<(typeof TRENDS)[number], LucideIcon> = {
  up: TrendingUp,
  down: TrendingDown,
  flat: Minus,
};

const TREND_WORDS: Record<(typeof TRENDS)[number], string> = {
  up: 'Trending up',
  down: 'Trending down',
  flat: 'Holding steady',
};

const CALLOUT_TONES = ['info', 'success', 'warning', 'accent'] as const;

const CALLOUT_ICONS: Record<(typeof CALLOUT_TONES)[number], LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleExclamationPoint,
  accent: Sparkles,
};

/**
 * Pure: a meter's level as a whole percentage from 0 to 100, 0 for a value
 * that is not a number yet.
 *
 * @param value The level.
 */
export function meterLevel(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(100, Math.max(0, Math.round(value)))
    : 0;
}

/**
 * One figure: its icon when it has one, its value with its trend, its label
 * and its note.
 *
 * @param props      The block.
 * @param props.card The figure.
 */
export function Stat({ card }: { card: BlockPropsOf<'Stat'> }) {
  const className = useBlockClass('stat');
  const Icon = blockIconOf(card.icon);
  const trend = pick(card.trend, TRENDS);
  const Trend = trend === undefined ? null : TREND_ICONS[trend];
  return (
    <div className={className}>
      {Icon !== null && (
        <span className="artee-block__icon">
          <Icon aria-hidden="true" />
        </span>
      )}
      <p className="artee-block__value">
        <span>{card.value}</span>
        {trend !== undefined && Trend !== null && (
          <span className={`artee-block__trend artee-block__trend--${trend}`}>
            <Trend aria-hidden="true" />
            <span className="artee-visually-hidden">{TREND_WORDS[trend]}</span>
          </span>
        )}
      </p>
      <p className="artee-block__label">{card.label}</p>
      {card.note && <p className="artee-block__note">{card.note}</p>}
    </div>
  );
}

/**
 * A level from 0 to 100 drawn as a bar, with its label, its percentage and
 * its note.
 *
 * @param props      The block.
 * @param props.card The meter.
 */
export function Meter({ card }: { card: BlockPropsOf<'Meter'> }) {
  const className = useBlockClass('meter');
  const level = meterLevel(card.value);
  return (
    <div className={className}>
      <div className="artee-block__meter-head">
        <span className="artee-block__label">{card.label}</span>
        <span className="artee-block__value">{`${level}%`}</span>
      </div>
      <div
        className="artee-block__track"
        role="meter"
        aria-label={card.label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
      >
        <span
          className="artee-block__fill"
          style={{ '--artee-block-level': `${level}%` } as CSSProperties}
        />
      </div>
      {card.note && <p className="artee-block__note">{card.note}</p>}
    </div>
  );
}

/**
 * Labelled bars under an optional title: each value from 0 to 100 sets its
 * bar's width, and its display text, else its percentage, shows beside the
 * label.
 *
 * @param props      The block.
 * @param props.card The bars.
 */
export function Bars({ card }: { card: BlockPropsOf<'Bars'> }) {
  const className = useBlockClass('bars');
  return (
    <div className={className}>
      {card.title && <h4 className="artee-block__heading">{card.title}</h4>}
      <ul className="artee-block__bars">
        {list(card.items).map((item, index) => {
          const level = meterLevel(item.value);
          const shown = item.display || `${level}%`;
          return (
            <li key={index} className="artee-block__bar">
              <div className="artee-block__meter-head">
                <span className="artee-block__label">{item.label}</span>
                <span className="artee-block__value">{shown}</span>
              </div>
              <div
                className="artee-block__track"
                role="meter"
                aria-label={item.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={level}
                aria-valuetext={shown}
              >
                <span
                  className="artee-block__fill"
                  style={{ '--artee-block-level': `${level}%` } as CSSProperties}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Label and value pairs, one per row.
 *
 * @param props      The block.
 * @param props.card The facts.
 */
export function Facts({ card }: { card: BlockPropsOf<'Facts'> }) {
  const className = useBlockClass('facts');
  return (
    <dl className={className}>
      {list(card.rows).map((row, index) => (
        <div key={index} className="artee-block__fact">
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * An icon tile with a title and one line of text.
 *
 * @param props      The block.
 * @param props.card The feature.
 */
export function Feature({ card }: { card: BlockPropsOf<'Feature'> }) {
  const className = useBlockClass('feature');
  const Icon = blockIconOf(card.icon);
  return (
    <div className={className}>
      <span className="artee-block__icon">{Icon !== null && <Icon aria-hidden="true" />}</span>
      <h4 className="artee-block__heading">{card.title}</h4>
      <p className="artee-block__text">{card.text}</p>
    </div>
  );
}

/**
 * A highlighted note: its icon, or its tone's, its title and its text.
 *
 * @param props      The block.
 * @param props.card The callout.
 */
export function Callout({ card }: { card: BlockPropsOf<'Callout'> }) {
  const tone = pick(card.tone, CALLOUT_TONES) ?? 'info';
  const className = useBlockClass('callout', tone);
  const Icon = blockIconOf(card.icon) ?? CALLOUT_ICONS[tone];
  return (
    <div className={className} role="note">
      <Icon className="artee-block__glyph" aria-hidden="true" />
      <div className="artee-block__copy">
        <p className="artee-block__heading">{card.title}</p>
        {card.text && <p className="artee-block__text">{card.text}</p>}
      </div>
    </div>
  );
}
