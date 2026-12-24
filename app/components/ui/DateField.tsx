'use client';

import { useRef, useState } from 'react';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import type { DateView, FieldRef } from '@mui/x-date-pickers/models';
import { fromDateText, toDateText } from '@/app/utils/dateText';
import FormField, { fieldAria, type FieldNote } from './FormField';
import { CLOSE_MS, OPEN_MS } from './ScaleTransition';

interface DateFieldProps extends FieldNote {
  id: string;
  label: string;
  /** `YYYY-MM-DD`, or empty. A half-typed date gives text that `isDateText` refuses. */
  value: string;
  onChange: (value: string) => void;
  /** First and last day to offer, as `YYYY-MM-DD`. */
  min?: string;
  max?: string;
  /** `year` suits a far date, such as a birthday. */
  openTo?: DateView;
}

const paperSx = {
  border: '1px solid var(--line)',
  borderRadius: '12px',
  backgroundColor: 'var(--surface)',
  backgroundImage: 'none',
};

// As fast as the other pop-ups.
const transition = { timeout: { enter: OPEN_MS, exit: CLOSE_MS } };

const incomplete = 'incomplete';

const toText = (date: Date | null) => {
  if (!date) return '';
  return Number.isNaN(date.getTime()) ? incomplete : toDateText(date);
};

export default function DateField({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  min,
  max,
  openTo = 'day',
}: DateFieldProps) {
  // The picker keeps its own Date, so a half-typed day is not lost on render.
  const [date, setDate] = useState<Date | null>(() => fromDateText(value));
  const [lastValue, setLastValue] = useState(value);
  const fieldRef = useRef<FieldRef<Date | null>>(null);

  if (value !== lastValue) {
    setLastValue(value);
    setDate(fromDateText(value));
  }

  const handleChange = (next: Date | null) => {
    const text = toText(next);
    setDate(next);
    setLastValue(text);
    onChange(text);
  };

  // The picker says nothing while only a part of the date is typed. Tell the form,
  // or it would take a half-typed date for an empty one.
  const reportHalfTyped = () => {
    if (date) return;
    const isHalfTyped = Boolean(fieldRef.current?.getSections().some((section) => section.value !== ''));
    const text = isHalfTyped ? incomplete : '';
    if (text === lastValue) return;
    setLastValue(text);
    onChange(text);
  };

  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <DatePicker
          value={date}
          onChange={handleChange}
          minDate={min ? fromDateText(min) ?? undefined : undefined}
          maxDate={max ? fromDateText(max) ?? undefined : undefined}
          openTo={openTo}
          format="dd-MMM-yyyy"
          localeText={{ fieldMonthPlaceholder: () => 'MMM' }}
          views={openTo === 'year' ? ['year', 'month', 'day'] : undefined}
          slotProps={{
            desktopTransition: transition,
            mobileTransition: transition,
            field: { clearable: true, fieldRef, onKeyUp: reportHalfTyped, onBlur: reportHalfTyped },
            desktopPaper: { sx: paperSx },
            mobilePaper: { sx: paperSx },
            textField: {
              id,
              fullWidth: true,
              error: Boolean(error),
              className: 'date-field',
              slotProps: { input: { 'aria-label': label, ...fieldAria(id, { hint, error }) } },
            },
          }}
        />
      </LocalizationProvider>
    </FormField>
  );
}
