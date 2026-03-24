import { HTMLSelect, Button, Tag, Slider, Popover, Menu, MenuItem, Spinner, Icon } from '@blueprintjs/core';
import { useState } from 'react';

/**
 * Renders a single select filter
 */
function SelectFilter({ label, options, value, onChange }) {
  return (
    <div>
      <label className="text-[10px] text-gray-600 font-medium uppercase tracking-wide block mb-1">{label}</label>
      <HTMLSelect
        value={value || ''}
        onChange={(e) => onChange(e.target.value || undefined)}
        className="bp5-dark  text-xs"
        small
      >
        <option value="">All</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label} {opt.count !== undefined && `(${opt.count})`}
          </option>
        ))}
      </HTMLSelect>
    </div>
  );
}

/**
 * Renders a multi-select filter with tags
 */
function MultiSelectFilter({ label, options, value = [], onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedValues = Array.isArray(value) ? value : [];

  const toggleValue = (val) => {
    const newValues = selectedValues.includes(val)
      ? selectedValues.filter(v => v !== val)
      : [...selectedValues, val];
    onChange(newValues.length > 0 ? newValues : undefined);
  };

  const clearAll = () => {
    onChange(undefined);
  };

  return (
    <div className="relative">
      <label className="text-[10px] text-gray-600 font-medium uppercase tracking-wide block mb-1">{label}</label>
      <Popover
        isOpen={isOpen}
        onInteraction={setIsOpen}
        usePortal={false}
        minimal={true}
        content={
          <Menu className="bp5-dark max-h-48 overflow-y-auto">
            {options.map((opt) => (
              <MenuItem
                key={opt.value}
                text={opt.label}
                icon={selectedValues.includes(opt.value) ? 'tick' : 'blank'}
                onClick={() => toggleValue(opt.value)}
                className="bp5-dark text-xs"
              />
            ))}
          </Menu>
        }
        placement="bottom-start"
        popoverClassName="bp5-dark"
      >
        <Button
          small
          fill
          rightIcon="caret-down"
          className="bp5-dark justify-between text-xs"
          text={selectedValues.length > 0 ? `${selectedValues.length} selected` : 'Select...'}
        />
      </Popover>
      {selectedValues.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1">
          {selectedValues.map((val) => {
            const opt = options.find(o => o.value === val);
            return (
              <Tag
                key={val}
                minimal
                small
                onRemove={() => toggleValue(val)}
                className="bp5-dark text-[10px]"
              >
                {opt?.label || val}
              </Tag>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Renders a date range filter
 */
function DateRangeFilter({ label, min, max, value, onChange }) {
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const handleStartChange = (e) => {
    const startDate = e.target.value;
    const endDate = value?.[1];
    onChange(startDate || endDate ? [startDate || undefined, endDate] : undefined);
  };

  const handleEndChange = (e) => {
    const startDate = value?.[0];
    const endDate = e.target.value;
    onChange(startDate || endDate ? [startDate, endDate || undefined] : undefined);
  };

  return (
    <div>
      <label className="text-[10px] text-gray-600 font-medium uppercase tracking-wide block mb-1">{label}</label>
      <div className="grid grid-cols-2 gap-1">
        <input
          type="date"
          value={formatDate(value?.[0])}
          onChange={handleStartChange}
          min={formatDate(min)}
          max={formatDate(max)}
          className="bp5-input bp5-small bp5-dark w-full text-[10px] px-2 py-1"
          placeholder="Start"
        />
        <input
          type="date"
          value={formatDate(value?.[1])}
          onChange={handleEndChange}
          min={formatDate(min)}
          max={formatDate(max)}
          className="bp5-input bp5-small bp5-dark w-full text-[10px] px-2 py-1"
          placeholder="End"
        />
      </div>
    </div>
  );
}

/**
 * Renders a numeric range filter with slider
 */
function RangeFilter({ label, min, max, value, onChange }) {
  const [localValue, setLocalValue] = useState(value || [min, max]);

  const handleChange = (newValue) => {
    setLocalValue(newValue);
  };

  const handleRelease = (newValue) => {
    setLocalValue(newValue);
    if (newValue[0] === min && newValue[1] === max) {
      onChange(undefined);
    } else {
      onChange(newValue);
    }
  };

  const currentMin = localValue?.[0] ?? min;
  const currentMax = localValue?.[1] ?? max;

  return (
    <div className='w-full px-2'>
      <div className="flex items-center justify-between mb-1">
        <label className="text-[10px] text-gray-600 font-medium uppercase tracking-wide">{label}</label>
        <div className="text-[10px] text-gray-500">
          {currentMin} - {currentMax}
        </div>
      </div>
      <div className="px-1">
        <Slider
          min={min}
          max={max}
          stepSize={1}
          labelStepSize={(max - min) / 2}
          value={currentMin}
          onChange={(val) => handleChange([val, currentMax])}
          onRelease={(val) => handleRelease([val, currentMax])}
          className="bp5-dark"
        />
        <Slider
          min={min}
          max={max}
          stepSize={1}
          labelStepSize={(max - min) / 2}
          value={currentMax}
          onChange={(val) => handleChange([currentMin, val])}
          onRelease={(val) => handleRelease([currentMin, val])}
          className="bp5-dark mt-1"
        />
      </div>
    </div>
  );
}

/**
 * Main FilterPanel component that renders all filters based on schema
 */
export default function FilterPanel({ schema, filters, onFilterChange, loading }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (loading) {
    return (
      <div className="p-2 flex items-center justify-center border border-gray-800 rounded bg-gray-950">
        <Spinner size={16} />
        <span className="text-xs text-gray-500 ml-2">Loading filters...</span>
      </div>
    );
  }

  if (!schema || !schema.filters) {
    return null;
  }

  const filterEntries = Object.entries(schema.filters);

  if (filterEntries.length === 0) {
    return null;
  }

  // Calculate number of active filters and get their summaries
  const activeFilters = Object.entries(filters).filter(([_, v]) => {
    if (v === undefined || v === null) return false;
    if (Array.isArray(v) && v.length === 0) return false;
    return true;
  });

  const activeFilterCount = activeFilters.length;

  // Generate summary of active filters for collapsed view
  const getFilterSummary = () => {
    if (activeFilterCount === 0) return 'Filters';

    return activeFilters.map(([key, value]) => {
      const filterDef = schema.filters[key];
      const label = key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

      if (filterDef.type === 'select') {
        const option = filterDef.options?.find(opt => opt.value === value);
        return `${label}: ${option?.label || value}`;
      } else if (filterDef.type === 'multiselect' && Array.isArray(value)) {
        return `${label}: ${value.length} selected`;
      } else if (filterDef.type === 'daterange' && Array.isArray(value)) {
        return `${label}: ${value[0] ? 'from ' + value[0] : ''}${value[1] ? ' to ' + value[1] : ''}`;
      } else if (filterDef.type === 'range' && Array.isArray(value)) {
        return `${label}: ${value[0]}-${value[1]}`;
      }
      return null;
    }).filter(Boolean);
  };

  const renderFilter = ([key, filterDef]) => {
    const { type, options, min, max } = filterDef;
    const value = filters[key];

    // Generate a readable label from the key
    const label = key
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    switch (type) {
      case 'select':
        return (
          <SelectFilter
            key={key}
            label={label}
            options={options || []}
            value={value}
            onChange={(val) => onFilterChange(key, val)}
          />
        );

      case 'multiselect':
        return (
          <MultiSelectFilter
            key={key}
            label={label}
            options={options || []}
            value={value}
            onChange={(val) => onFilterChange(key, val)}
          />
        );

      case 'daterange':
        return (
          <DateRangeFilter
            key={key}
            label={label}
            min={min}
            max={max}
            value={value}
            onChange={(val) => onFilterChange(key, val)}
          />
        );

      case 'range':
        return (
          <RangeFilter
            key={key}
            label={label}
            min={min}
            max={max}
            value={value}
            onChange={(val) => onFilterChange(key, val)}
          />
        );

      default:
        return null;
    }
  };

  const filterSummaries = getFilterSummary();

  return (
    <div className="border border-gray-800 bg-gray-950">
      {/* Collapsed Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-3 py-2 flex items-center justify-between bg-gray-950"
        style={{background:"#030712"}}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Icon
            icon={isExpanded ? 'chevron-down' : 'chevron-right'}
            size={12}
            className="text-gray-500 shrink-0"
          />
          {activeFilterCount === 0 ? (
            <span className="text-xs text-gray-500">Filters</span>
          ) : (
            <div className="flex items-center gap-1 flex-wrap min-w-0">
              <span className="text-xs font-medium text-blue-400 shrink-0">
                {activeFilterCount} active
              </span>
              {!isExpanded && filterSummaries.length > 0 && (
                <>
                  <span className="text-xs text-gray-600">·</span>
                  <span className="text-xs text-gray-500 truncate">
                    {filterSummaries[0]}
                  </span>
                  {filterSummaries.length > 1 && (
                    <Tag minimal small className="bp5-dark text-xs">
                      +{filterSummaries.length - 1}
                    </Tag>
                  )}
                </>
              )}
            </div>
          )}
        </div>
        {activeFilterCount > 0 && (
          <Button
            small
            minimal
            intent="warning"
            text="Clear"
            onClick={(e) => {
              e.stopPropagation();
              Object.keys(filters).forEach(key => onFilterChange(key, undefined));
            }}
            className="bp5-dark ml-2"
          />
        )}
      </button>

      {/* Expanded Filter Content */}
      {isExpanded && (
        <div className="px-1 pb-3 pt-1 space-y-2 border-t border-gray-800 bg-gray-950 flex flex-wrap gap-2 justify-center overflow-visible">
          {filterEntries.map(renderFilter)}
        </div>
      )}
    </div>
  );
}
