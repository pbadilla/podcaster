'use client';

import { useId } from 'react';
import utilities from '../../styles/utilities.module.css';
import styles from './SearchInput.module.css';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}

export const SearchInput = ({ value, onChange, placeholder, label }: SearchInputProps) => {
  const id = useId();
  return (
    <>
      <label htmlFor={id} className={utilities.visuallyHidden}>
        {label}
      </label>
      <input
        id={id}
        type="search"
        className={styles.input}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
      />
    </>
  );
};
