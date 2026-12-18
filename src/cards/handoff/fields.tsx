import {
  parseStructuredRules,
  useFormName,
  useFormValidation,
  useGetFieldValue,
  useIsStreaming,
  useSetFieldValue,
} from '@openuidev/react-lang';
import { useEffect, useId, useMemo, useRef } from 'react';

interface Rules {
  required?: boolean;
  email?: boolean;
  maxLength?: number;
}

/**
 * One field of an OpenUI form: its value lives in the form's state under its
 * name, its rules run through OpenUI's validators on blur and on submit, and
 * its error shows under it. An `initial` value fills it once, only while the
 * form's state has nothing for it, so a visitor's own edit or a restored form
 * is never overwritten.
 *
 * @param props              The field.
 * @param props.name         The field's name in the form state.
 * @param props.label        Its label.
 * @param props.rules        Its validation rules (`required`, `email`, `maxLength`).
 * @param props.type         The input's type.
 * @param props.autoComplete The input's autocomplete hint.
 * @param props.multiline    Whether it is a text area.
 * @param props.full         Whether it spans the form's width.
 * @param props.initial      A value to fill it with while it is empty.
 */
export function TextField({
  name,
  label,
  rules,
  type = 'text',
  autoComplete,
  multiline = false,
  full = false,
  initial,
}: {
  name: string;
  label: string;
  rules: Rules;
  type?: 'text' | 'email';
  autoComplete?: string | undefined;
  multiline?: boolean;
  full?: boolean;
  initial?: string | undefined;
}) {
  const formName = useFormName();
  const getFieldValue = useGetFieldValue();
  const setFieldValue = useSetFieldValue();
  const validation = useFormValidation();
  const streaming = useIsStreaming();
  const id = useId();
  const parsed = useMemo(() => parseStructuredRules(rules), [rules]);
  const raw: unknown = getFieldValue(formName, name);
  const value = typeof raw === 'string' ? raw : '';
  const error = validation?.errors[name];

  useEffect(() => {
    validation?.registerField(name, parsed, () => getFieldValue(formName, name));
    return () => validation?.unregisterField(name);
  }, [validation, name, parsed, getFieldValue, formName]);

  const prefilled = useRef(false);
  useEffect(() => {
    if (prefilled.current || initial === undefined || initial === '') {
      return;
    }
    prefilled.current = true;
    if (getFieldValue(formName, name) === undefined) {
      setFieldValue(formName, multiline ? 'TextArea' : 'Input', name, initial);
    }
  }, [initial, getFieldValue, setFieldValue, formName, name, multiline]);

  const change = (next: string) => {
    setFieldValue(formName, multiline ? 'TextArea' : 'Input', name, next);
    if (error !== undefined) {
      validation?.validateField(name, next, parsed);
    }
  };
  const common = {
    id: `${id}-${name}`,
    name,
    value,
    disabled: streaming,
    maxLength: rules.maxLength,
    'aria-invalid': error !== undefined,
    ...(error !== undefined ? { 'aria-describedby': `${id}-${name}-error` } : {}),
    onBlur: () => validation?.validateField(name, value, parsed),
  };

  return (
    <label className={`artee-field${full ? ' artee-handoff__full' : ''}`} htmlFor={`${id}-${name}`}>
      <span className="artee-field__label">
        {label}
        {rules.required !== true && <span className="artee-field__optional"> (optional)</span>}
      </span>
      {multiline ? (
        <textarea {...common} rows={3} onChange={(event) => change(event.target.value)} />
      ) : (
        <input
          {...common}
          type={type}
          required={rules.required === true}
          {...(autoComplete !== undefined ? { autoComplete } : {})}
          onChange={(event) => change(event.target.value)}
        />
      )}
      {error !== undefined && (
        <span className="artee-field__error" id={`${id}-${name}-error`} role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

/**
 * The field people leave empty and form-filling bots fill in, kept in the
 * form's state like the others and hidden from view and from assistive tech.
 *
 * @param props      The field.
 * @param props.name The field's name in the form state.
 */
export function TrapField({ name }: { name: string }) {
  const formName = useFormName();
  const getFieldValue = useGetFieldValue();
  const setFieldValue = useSetFieldValue();
  const raw: unknown = getFieldValue(formName, name);
  return (
    <label className="artee-visually-hidden" aria-hidden="true">
      Website
      <input
        type="text"
        name={name}
        tabIndex={-1}
        autoComplete="off"
        value={typeof raw === 'string' ? raw : ''}
        onChange={(event) => setFieldValue(formName, 'Input', name, event.target.value)}
      />
    </label>
  );
}
