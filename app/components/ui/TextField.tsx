import React from 'react';
import FormField, { fieldAria, type FieldNote } from './FormField';

interface BaseProps extends FieldNote {
  id: string;
  label: string;
}

type TextFieldProps = BaseProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'>;
type TextAreaFieldProps = BaseProps & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>;

export const fieldClass = (error?: string, className?: string) =>
  ['field', error && 'border-danger', className].filter(Boolean).join(' ');

export default function TextField({ id, label, hint, error, className, ...props }: TextFieldProps) {
  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <input id={id} name={id} className={fieldClass(error, className)} {...fieldAria(id, { hint, error })} {...props} />
    </FormField>
  );
}

export function TextAreaField({ id, label, hint, error, className, ...props }: TextAreaFieldProps) {
  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <textarea id={id} name={id} className={fieldClass(error, className)} {...fieldAria(id, { hint, error })} {...props} />
    </FormField>
  );
}
