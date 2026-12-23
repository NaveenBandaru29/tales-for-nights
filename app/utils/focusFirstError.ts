/** Bring the first field with an error into view, shake it once and put the cursor in it. */
export function focusFirstError(form: HTMLElement) {
  // Wait for React to mark the fields.
  requestAnimationFrame(() => {
    const field = form.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]');
    if (!field) return;
    const target = field.querySelector<HTMLElement>('.ProseMirror, [role="spinbutton"]') ?? field;
    field.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
    field.classList.add('t-shake');
    field.addEventListener('animationend', () => field.classList.remove('t-shake'), { once: true });
  });
}
