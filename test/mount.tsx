import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/**
 * Renders an element into a fresh container in the test document, flushing
 * effects and pending promises.
 *
 * @param element The element to render.
 */
export async function mount(element: ReactElement) {
  const container = document.createElement('div');
  document.body.append(container);
  let root: Root | undefined;
  await act(async () => {
    root = createRoot(container);
    root.render(element);
  });
  return {
    container,
    async rerender(next: ReactElement) {
      await act(async () => root?.render(next));
    },
    async settle() {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
    },
    unmount() {
      act(() => root?.unmount());
      container.remove();
    },
  };
}

/**
 * Clicks an element inside `act`, so React handles the event and its updates.
 *
 * @param element The element to click.
 */
export async function click(element: Element | null | undefined) {
  await act(async () => {
    element?.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0 }));
  });
}

/**
 * Presses a key on an element inside `act`.
 *
 * @param element The element with focus.
 * @param key     The key, as `KeyboardEvent.key` names it.
 */
export async function press(element: Element | null | undefined, key: string) {
  await act(async () => {
    element?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  });
}

/**
 * Types a value into a field inside `act`, as React's change event expects.
 *
 * @param field The input or text area.
 * @param value The value to type.
 */
export async function type(field: Element | null | undefined, value: string) {
  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
    return;
  }
  const prototype = Object.getPrototypeOf(field) as object;
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
  await act(async () => {
    setter?.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
