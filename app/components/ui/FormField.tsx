import React from 'react';

export interface FieldNote {
  /** Help shown under the field. The error takes its place. */
  hint?: string;
  error?: string;
}

interface FormFieldProps extends FieldNote {
  id: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}

/** The aria attributes that tie a control to the note under it. */
export function fieldAria(id: string, { hint, error }: FieldNote) {
  return {
    'aria-invalid': Boolean(error),
    'aria-describedby': error || hint ? `${id}-note` : undefined,
  };
}

/** Label, control, then one line for the hint or the error. */
export default function FormField({ id, label, hint, error, className, children }: FormFieldProps) {
  const note = error || hint;

  return (
    <div className={className}>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {children}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-xs ${error ? 'text-danger' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
