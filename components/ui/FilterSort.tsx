'use client';

import { useId, useState, type ChangeEvent, type ReactNode } from 'react';
import styles from './FilterSort.module.css';

interface Filter<T> {
  id: string;
  label: string;
  getValue: (value: T) => string | undefined;
  options?: readonly { value: string; label: string }[];
}

interface Sort<T> {
  id: string;
  label: string;
  // The filtered array is a copy and can be sorted in place.
  order?: (values: T[]) => T[];
}

interface FilterSortProps<T> {
  values: readonly T[];
  filters: readonly Filter<T>[];
  sorts: readonly Sort<T>[];
  itemLabel: string;
  children: (results: readonly T[]) => ReactNode;
}

export default function FilterSort<T>({ values, filters, sorts, itemLabel, children }: FilterSortProps<T>) {
  const fieldId = useId();
  const controlsId = `${fieldId}-controls`;
  const label = `Filter and sort ${itemLabel}`;
  const [open, setOpen] = useState(false);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [sortId, setSortId] = useState('');
  const sort = sorts.find(option => option.id === sortId) ?? sorts[0];
  const fields = filters.map(filter => {
    const selected = selections[filter.id] ?? filter.options?.[0]?.value ?? '';
    return { ...filter, selected, query: filter.options ? selected : selected.trim().toLowerCase() };
  });

  let results = values;
  if (open) {
    const filtered = values.filter(value => fields.every(({ query, options, getValue }) => {
      if (!query) return true;
      const fieldValue = getValue(value);
      return options ? fieldValue === query : fieldValue?.toLowerCase().includes(query);
    }));
    results = sort?.order?.(filtered) ?? filtered;
  }

  return (
    <>
      <div className={styles.filterBar}>
        <p className={styles.resultCount} role="status">
          {results.length ? `Showing ${results.length} of ${values.length} ${itemLabel}` : `No ${itemLabel} match these filters.`}
        </p>
        <button
          type="button"
          className={styles.filterToggle}
          aria-label={label}
          title={label}
          aria-expanded={open}
          aria-controls={controlsId}
          onClick={() => setOpen(!open)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 5h16l-6 7v5l-4 2v-7z" />
          </svg>
        </button>
      </div>
      <div id={controlsId} className={styles.controls} role="group" aria-label={label} hidden={!open}>
        {fields.map(filter => {
          const field = {
            id: `${fieldId}-filter-${filter.id}`,
            value: filter.selected,
            onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
              setSelections({ ...selections, [filter.id]: event.target.value }),
          };

          return (
            <div key={filter.id}>
              <label htmlFor={field.id}>{filter.label}</label>
              {filter.options ? (
                <select {...field}>
                  {filter.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              ) : <input {...field} type="search" />}
            </div>
          );
        })}
        {sort && (
          <div>
            <label htmlFor={`${fieldId}-sort`}>Sort by</label>
            <select id={`${fieldId}-sort`} value={sort.id} onChange={event => setSortId(event.target.value)}>
              {sorts.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
          </div>
        )}
        {filters.length > 0 && (
          <button type="button" className={styles.clearFilters} onClick={() => setSelections({})}>
            Clear all filters
          </button>
        )}
      </div>
      {children(results)}
    </>
  );
}
