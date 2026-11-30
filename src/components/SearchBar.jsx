'use client';

import React from 'react';
import { Search } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  filterValue,
  onFilterChange,
  filterOptions = [],
  filterLabel = 'All',
}) {
  return (
    <div className="toolbar-row">
      <div className="search-input-wrap">
        <Search size={17} className="search-input-icon" />
        <input
          type="text"
          className="search-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      </div>

      {filterOptions.length > 0 && onFilterChange && (
        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 170 }}
          value={filterValue}
          onChange={(e) => onFilterChange(e.target.value)}
          aria-label="Filter results"
        >
          <option value="All">{filterLabel}</option>
          {filterOptions.map((opt) => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
