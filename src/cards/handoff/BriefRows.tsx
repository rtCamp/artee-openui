import {
  useFormName,
  useGetFieldValue,
  useSetDefaultValue,
  useSetFieldValue,
} from '@openuidev/react-lang';
import { useState } from 'react';

type Row = { label: string; value: string };

/**
 * Pure: brief rows from the form state, or the card's own rows until the
 * form holds some.
 *
 * @param stored   The rows in the form state, if any.
 * @param fallback The card's rows.
 */
export function briefRows(stored: unknown, fallback: readonly Row[]): Row[] {
  return Array.isArray(stored)
    ? stored.flatMap((row: unknown) =>
        typeof row === 'object' && row !== null && 'label' in row && 'value' in row
          ? [{ label: String(row.label), value: String(row.value) }]
          : [],
      )
    : [...fallback];
}

/**
 * The brief the team gets, one row per fact, each editable in place. The
 * rows are one field of the OpenUI form, `rows`, seeded with the card's rows
 * once the reply has streamed.
 *
 * @param props      The card's rows.
 * @param props.rows The rows the reply filled in.
 */
export function BriefRows({ rows }: { rows: readonly Row[] }) {
  const formName = useFormName();
  const getFieldValue = useGetFieldValue();
  const setFieldValue = useSetFieldValue();
  const [editing, setEditing] = useState<number | null>(null);
  const stored: unknown = getFieldValue(formName, 'rows');
  const current = briefRows(stored, rows);
  useSetDefaultValue({
    ...(formName !== undefined ? { formName } : {}),
    componentType: 'BriefRows',
    name: 'rows',
    existingValue: stored,
    defaultValue: [...rows],
  });
  const change = (index: number, value: string) =>
    setFieldValue(
      formName,
      'BriefRows',
      'rows',
      current.map((row, at) => (at === index ? { ...row, value } : row)),
    );

  return (
    <div className="artee-brief">
      <dl className="artee-brief__rows">
        {current.map((row, index) => (
          <div key={index} className="artee-brief__row">
            <dt>{row.label}</dt>
            <dd>
              {editing === index ? (
                <input
                  type="text"
                  maxLength={300}
                  aria-label={row.label}
                  value={row.value}
                  onChange={(event) => change(index, event.target.value)}
                  onBlur={() => setEditing(null)}
                />
              ) : (
                row.value
              )}
            </dd>
            <button
              type="button"
              className="artee-link-button"
              aria-label={`Edit ${row.label}`}
              onClick={() => setEditing(editing === index ? null : index)}
            >
              {editing === index ? 'Done' : 'Edit'}
            </button>
          </div>
        ))}
      </dl>
    </div>
  );
}
