import React from 'react';
import CreatableSelect from "react-select/creatable";
import { CSSObjectWithLabel } from 'react-select';

export interface OptionsType {
    label: string;
    value: string;
}

interface CreatableSelectProps {
    isMulti: boolean;
    isClearable: boolean;
    options: OptionsType[];
    value: any;
    onChange: any;
    getOptionLabel?: any; // Ensure label is shown correctly
    getOptionValue?: any;
    placeholder?: string;
    className?: string;
}

const SelectField = (props: CreatableSelectProps) => {

    const {
        isClearable,
        isMulti = false,
        onChange,
        options,
        value,
        className,
        getOptionLabel,
        getOptionValue,
        placeholder,
    } = props;

    const customStyles = {
        control: (styles: CSSObjectWithLabel, { isFocused }: any) => ({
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
        option: (styles: CSSObjectWithLabel, { isSelected, isFocused }: any) => ({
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
        menu: (styles: CSSObjectWithLabel) => ({
            ...styles,
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: '8px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
            overflow: 'hidden',
            zIndex: 20,
        }),
        menuList: (styles: CSSObjectWithLabel) => ({
            ...styles,
            padding: '4px',
        }),
        input: (styles: CSSObjectWithLabel) => ({
            ...styles,
            color: 'var(--ink)',
            fontSize: '14px',
            padding: '4px',
        }),
        placeholder: (styles: CSSObjectWithLabel) => ({
            ...styles,
            color: 'var(--muted)',
            fontSize: '14px',
        }),
        singleValue: (styles: CSSObjectWithLabel) => ({
            ...styles,
            color: 'var(--ink)',
        }),
        multiValue: (styles: CSSObjectWithLabel) => ({
            ...styles,
            backgroundColor: 'var(--brass-soft)',
            border: '1px solid var(--line)',
            borderRadius: '999px',
        }),
        multiValueLabel: (styles: CSSObjectWithLabel) => ({
            ...styles,
            color: 'var(--ink)',
            fontSize: '12px',
            paddingLeft: '8px',
        }),
        multiValueRemove: (styles: CSSObjectWithLabel) => ({
            ...styles,
            color: 'var(--muted)',
            borderRadius: '999px',
            '&:hover': {
                backgroundColor: 'var(--surface-2)',
                color: 'var(--ink)',
            },
        }),
        clearIndicator: (styles: CSSObjectWithLabel) => ({
            ...styles,
            color: 'var(--muted)',
            '&:hover': {
                color: 'var(--ink)',
            },
        }),
        dropdownIndicator: (styles: CSSObjectWithLabel) => ({
            ...styles,
            color: 'var(--muted)',
            '&:hover': {
                color: 'var(--ink)',
            },
        }),
        indicatorSeparator: (styles: CSSObjectWithLabel) => ({
            ...styles,
            backgroundColor: 'var(--line)',
        }),
        noOptionsMessage: (styles: CSSObjectWithLabel) => ({
            ...styles,
            color: 'var(--muted)',
            fontSize: '13px',
        }),
    };

    return (
        <CreatableSelect
            isMulti={isMulti}
            isClearable={isClearable}
            styles={customStyles}
            onChange={onChange}
            options={options as OptionsType[]}
            value={value}
            className={className || ""}
            getOptionLabel={getOptionLabel}
            getOptionValue={getOptionValue}
            placeholder={placeholder || "-- Select --"}
        />
    );
};

export default SelectField;
