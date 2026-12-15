import { useState } from 'react';

type Row = { label: string; value: string };

/**
 * The brief the team gets, one row per fact, each editable in place.
 *
 * @param props          The rows and how to change them.
 * @param props.rows     The rows.
 * @param props.onChange Change the rows.
 */
export function BriefRows({ rows, onChange }: { rows: Row[]; onChange: (rows: Row[]) => void }) {
  const [editing, setEditing] = useState<number | null>(null);

  return (
    <div className="aipwc-brief">
      <dl className="aipwc-brief__rows">
        {rows.map((row, index) => (
          <div key={row.label} className="aipwc-brief__row">
            <dt>{row.label}</dt>
            <dd>
              {editing === index ? (
                <input
                  type="text"
                  maxLength={300}
                  aria-label={row.label}
                  value={row.value}
                  onChange={(event) =>
                    onChange(
                      rows.map((r, i) => (i === index ? { ...r, value: event.target.value } : r)),
                    )
                  }
                  onBlur={() => setEditing(null)}
                />
              ) : (
                row.value
              )}
            </dd>
            <button
              type="button"
              className="aipwc-link-button"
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
