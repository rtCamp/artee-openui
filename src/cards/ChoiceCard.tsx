import { ArrowRight, Check } from 'lucide-react';
import { useState, type CSSProperties } from 'react';

import { useNumberKeys } from '@/cards/numberKeys';

const SHORT_OPTION = 48;

/**
 * Pure: whether the options are short enough to sit two to a row on a wide
 * screen: more than two of them, none longer than a short label.
 *
 * @param options The options, in order.
 */
export function gridOptions(options: readonly string[]): boolean {
  return options.length > 2 && options.every((option) => option.length <= SHORT_OPTION);
}

/**
 * Pure: the picked labels after the visitor toggles one.
 *
 * @param selected The picked labels.
 * @param label    The toggled label.
 * @param multi    Whether several can be picked.
 */
export function toggleChoice(selected: string[], label: string, multi: boolean): string[] {
  if (!multi) {
    return [label];
  }
  return selected.includes(label)
    ? selected.filter((picked) => picked !== label)
    : [...selected, label];
}

/**
 * What comes next in a reply: a tray with the question when there is one, and
 * the options as rows with their number and an arrow. One option sends at
 * once (by tap or its number key); several send with Continue. Skip comes
 * last.
 *
 * @param props          The choices and what to do with them.
 * @param props.id       A stable id for the title.
 * @param props.title    The question, when there is one.
 * @param props.label    The accessible name of the options when there is no title.
 * @param props.options  The options, in order.
 * @param props.multi    Whether several can be picked.
 * @param props.columns  Whether short options may sit two to a row.
 * @param props.onPick   Send the picked options.
 * @param props.onSkip   Skip the question, when it can be skipped.
 * @param props.disabled Whether sending is off.
 * @param props.dataAsk  The question card's id.
 */
export function ChoiceCard({
  id,
  title,
  label,
  options,
  multi,
  columns = false,
  onPick,
  onSkip,
  disabled = false,
  dataAsk,
}: {
  id: string;
  title?: string | undefined;
  label: string;
  options: string[];
  multi: boolean;
  columns?: boolean;
  onPick: (labels: string[]) => void;
  onSkip?: (() => void) | undefined;
  disabled?: boolean;
  dataAsk?: string | undefined;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const titleId = `aipwc-next-${id}`;
  const pick = (option: string) => {
    if (multi) {
      setSelected(toggleChoice(selected, option, true));
    } else {
      onPick([option]);
    }
  };
  useNumberKeys(
    options.length,
    (index) => {
      const option = options[index];
      if (option !== undefined) {
        pick(option);
      }
    },
    !disabled,
  );
  const named = title !== undefined ? { 'aria-labelledby': titleId } : { 'aria-label': label };
  const grid = columns && gridOptions(options) ? ' aipwc-next__options--grid' : '';

  return (
    <section
      className="aipwc-next aipwc-stage aipwc-stage--1"
      {...named}
      {...(dataAsk !== undefined ? { 'data-ask': dataAsk } : {})}
    >
      {title !== undefined && (
        <p className="aipwc-next__question" id={titleId}>
          {title}
        </p>
      )}
      {multi && <p className="aipwc-hint">Select all that apply.</p>}
      <div className={`aipwc-next__options${grid}`} role="group" {...named}>
        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            className="aipwc-next__option"
            style={{ '--artee-next-i': index, '--aipwc-next-i': index } as CSSProperties}
            disabled={disabled}
            {...(multi ? { 'aria-pressed': selected.includes(option) } : {})}
            onClick={() => pick(option)}
          >
            <kbd className="aipwc-next__key" aria-hidden="true">
              {selected.includes(option) ? (
                <Check className="aipwc-icon aipwc-icon--xs" />
              ) : (
                index + 1
              )}
            </kbd>
            <span className="aipwc-next__label">{option}</span>
            {!multi && <ArrowRight className="aipwc-next__go" aria-hidden="true" />}
          </button>
        ))}
      </div>
      {(multi || onSkip !== undefined) && (
        <div className="aipwc-next__foot">
          {multi && (
            <button
              type="button"
              className="aipwc-button aipwc-button--primary aipwc-button--sm"
              disabled={disabled || selected.length === 0}
              onClick={() => onPick(selected)}
            >
              Continue
            </button>
          )}
          {onSkip !== undefined && (
            <button
              type="button"
              className="aipwc-link-button aipwc-next__skip"
              disabled={disabled}
              onClick={onSkip}
            >
              Skip
            </button>
          )}
        </div>
      )}
    </section>
  );
}
