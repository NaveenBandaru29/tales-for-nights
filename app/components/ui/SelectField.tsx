import React from 'react';
import CreatableSelect from "react-select/creatable";
import type { MultiValue, StylesConfig } from 'react-select';

export interface OptionsType {
    label: string;
    value: string;
}

interface CreatableSelectProps {
    isMulti: true;
    isClearable: boolean;
    options: OptionsType[];
    value: MultiValue<OptionsType>;
    onChange: (value: MultiValue<OptionsType>) => void;
    getOptionLabel?: (option: OptionsType) => string; // Ensure label is shown correctly
    getOptionValue?: (option: OptionsType) => string;
    placeholder?: string;
    /** The name a screen reader says for the field. */
    label?: string;
    className?: string;
    /** Draws the list above a dialog, so the dialog's edge does not cut it. */
    overDialog?: boolean;
}

const SelectField = (props: CreatableSelectProps) => {

    const {
        isClearable,
        isMulti,
        onChange,
        options,
        value,
        className,
        getOptionLabel,
        getOptionValue,
        placeholder,
        label,
        overDialog = false,
    } = props;

    const customStyles: StylesConfig<OptionsType, true> = {
        control: (styles, { isFocused }) => ({
            ...styles,
            backgroundColor: 'var(--surface)',
            borderColor: isFocused ? 'var(--brass)' : 'var(--line)',
            borderRadius: '8px',
            minHeight: '42px',
            boxShadow: isFocused ? '0 0 0 3px color-mix(in srgb, var(--brass) 18%, transparent)' : 'none',
            fontSize: '14px',
            '&:hover': {
                borderColor: isFocused ? 'var(--brass)' : 'var(--muted)',
            },
        }),
        option: (styles, { isSelected, isFocused }) => ({
            ...styles,
            backgroundColor: isSelected
                ? 'var(--brass)'
                : isFocused
                    ? 'var(--surface-2)'
                    : 'transparent',
            color: isSelected ? 'var(--paper)' : 'var(--ink)',
            padding: '10px 16px',
            fontSize: '14px',
            cursor: 'pointer',
            '&:active': {
                backgroundColor: isSelected ? 'var(--brass)' : 'var(--surface-2)',
            },
        }),
        menu: (styles) => ({
            ...styles,
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: '8px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
            overflow: 'hidden',
            zIndex: 20,
        }),
        menuPortal: (styles) => ({
            ...styles,
            zIndex: 1400,
        }),
        menuList: (styles) => ({
            ...styles,
            padding: '4px',
        }),
        input: (styles) => ({
            ...styles,
            color: 'var(--ink)',
            fontSize: '14px',
            padding: '4px',
        }),
        placeholder: (styles) => ({
            ...styles,
            color: 'var(--muted)',
            fontSize: '14px',
        }),
        singleValue: (styles) => ({
            ...styles,
            color: 'var(--ink)',
        }),
        multiValue: (styles) => ({
            ...styles,
            backgroundColor: 'var(--brass-soft)',
            border: '1px solid var(--line)',
            borderRadius: '999px',
        }),
        multiValueLabel: (styles) => ({
            ...styles,
            color: 'var(--ink)',
            fontSize: '12px',
            paddingLeft: '8px',
        }),
        multiValueRemove: (styles) => ({
            ...styles,
            color: 'var(--muted)',
            borderRadius: '999px',
            '&:hover': {
                backgroundColor: 'var(--surface-2)',
                color: 'var(--ink)',
            },
        }),
        clearIndicator: (styles) => ({
            ...styles,
            color: 'var(--muted)',
            '&:hover': {
                color: 'var(--ink)',
            },
        }),
        dropdownIndicator: (styles) => ({
            ...styles,
            color: 'var(--muted)',
            '&:hover': {
                color: 'var(--ink)',
            },
        }),
        indicatorSeparator: (styles) => ({
            ...styles,
            backgroundColor: 'var(--line)',
        }),
        noOptionsMessage: (styles) => ({
            ...styles,
            color: 'var(--muted)',
            fontSize: '13px',
        }),
    };

    return (
        <CreatableSelect
            aria-label={label}
            isMulti={isMulti}
            isClearable={isClearable}
            styles={customStyles}
            onChange={onChange}
            options={options}
            value={value}
            className={className || ""}
            getOptionLabel={getOptionLabel}
            getOptionValue={getOptionValue}
            placeholder={placeholder || "-- Select --"}
            menuPortalTarget={overDialog ? document.body : undefined}
            // "fixed" opens the list upwards when there is no room, and never scrolls the page.
            menuPosition={overDialog ? "fixed" : "absolute"}
            menuPlacement={overDialog ? "auto" : "bottom"}
        />
    );
};

export default SelectField;
