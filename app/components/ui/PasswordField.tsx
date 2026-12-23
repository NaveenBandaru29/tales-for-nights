'use client';

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import FormField, { fieldAria, type FieldNote } from './FormField';
import IconButton from './IconButton';
import IconSwap from './IconSwap';
import { fieldClass } from './TextField';

type PasswordFieldProps = FieldNote & {
  id: string;
  label: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'>;

/** A password input with an eye button that shows or hides what is typed. */
export default function PasswordField({ id, label, hint, error, className, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          className={fieldClass(error, `password-field pr-12 ${className ?? ''}`)}
          {...fieldAria(id, { hint, error })}
          {...props}
        />
        <IconButton
          type="button"
          variant="ghost"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-0.5 my-auto"
        >
          <IconSwap showSecond={visible} first={<Eye size={18} />} second={<EyeOff size={18} />} />
        </IconButton>
      </div>
    </FormField>
  );
}
