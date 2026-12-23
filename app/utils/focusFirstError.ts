/** Bring the first field with an error into view and put the cursor in it. */
export function focusFirstError(form: HTMLElement) {
  // Wait for React to mark the fields.
  requestAnimationFrame(() => {
    const field = form.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]');
    if (!field) return;
    const target = field.querySelector<HTMLElement>('.ProseMirror, [role="spinbutton"]') ?? field;
    field.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
  });
}
