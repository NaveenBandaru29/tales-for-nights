'use client';

import { useState } from 'react';
import { PhoneInput, type CountryIso2 } from 'react-international-phone';
import 'react-international-phone/style.css';
import FormField, { fieldAria, type FieldNote } from './FormField';

interface PhoneFieldProps extends FieldNote {
  id: string;
  label: string;
  /** `+` and digits only, such as `+919876543210`, or empty. */
  value: string;
  onChange: (value: string) => void;
  defaultCountry?: CountryIso2;
  required?: boolean;
}

export default function PhoneField({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  defaultCountry = 'in',
  required,
}: PhoneFieldProps) {
  // The input always shows a country code. The code alone is not a number, so
  // the form gets an empty value while the input keeps what it shows.
  const [shown, setShown] = useState(value);
  const [lastValue, setLastValue] = useState(value);

  if (value !== lastValue) {
    setLastValue(value);
    setShown(value);
  }

  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <PhoneInput
        value={shown}
        defaultCountry={defaultCountry}
        forceDialCode
        onChange={(phone, { country }) => {
          const next = phone === `+${country.dialCode}` ? '' : phone;
          setShown(phone);
          setLastValue(next);
          if (next !== value) onChange(next);
        }}
        className={`phone-field ${error ? 'phone-field-error' : ''}`}
        name={id}
        required={required}
        inputProps={{ id, autoComplete: 'tel', ...fieldAria(id, { hint, error }) }}
      />
    </FormField>
  );
}
