import { HTMLSelect, TagInput, InputGroup, MenuItem, Button } from '@blueprintjs/core'
import { MultiSelect } from '@blueprintjs/select'
import { DateInput } from '@blueprintjs/datetime'

/**
 * Dynamic filter component that renders based on schema definition
 */
export default function DynamicFilter({ 
  filterKey, 
  filterDef, 
  value, 
  onChange, 
  options = [],
  disabled = false
}) {
  if (!filterDef) return null

  const handleChange = (newValue) => {
    onChange(filterKey, newValue)
  }

  // Render based on filter type
  switch (filterDef.type) {
    case 'select':
      return (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300 font-medium">
            {filterDef.label}:
          </span>
          <HTMLSelect
            value={value || 'all'}
            onChange={(e) => {
              const val = e.target.value
              handleChange(val === 'all' ? undefined : val)
            }}
            className="bp5-dark"
            disabled={disabled}
          >
            <option value="all">All {filterDef.label}</option>
            {(options.length > 0 ? options : filterDef.options || []).map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label || opt.value}
              </option>
            ))}
          </HTMLSelect>
        </div>
      )

    case 'multiselect': {
      const items = filterDef.options || []
      const selectedItems = items.filter(item => value?.includes(item.value))
      
      return (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300 font-medium">
            {filterDef.label}:
          </span>
          <MultiSelect
            items={items}
            selectedItems={selectedItems}
            onItemSelect={(item) => {
              const currentValue = value || []
              const newValue = currentValue.includes(item.value)
                ? currentValue.filter(v => v !== item.value)
                : [...currentValue, item.value]
              handleChange(newValue.length > 0 ? newValue : undefined)
            }}
            itemRenderer={(item, { handleClick, modifiers }) => (
              <MenuItem
                key={item.value}
                text={item.label || item.value}
                onClick={handleClick}
                active={modifiers.active}
                icon={value?.includes(item.value) ? 'tick' : 'blank'}
              />
            )}
            tagRenderer={(item) => item.label || item.value}
            tagInputProps={{
              onRemove: (tag, index) => {
                const newValue = [...(value || [])]
                newValue.splice(index, 1)
                handleChange(newValue.length > 0 ? newValue : undefined)
              },
              placeholder: `Select ${filterDef.label}...`,
              tagProps: { minimal: true }
            }}
            popoverProps={{ minimal: true }}
            resetOnSelect={true}
            className="bp5-dark"
            disabled={disabled}
          />
        </div>
      )
    }

    case 'text':
      return (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300 font-medium">
            {filterDef.label}:
          </span>
          <InputGroup
            value={value || ''}
            onChange={(e) => handleChange(e.target.value || undefined)}
            placeholder={filterDef.placeholder || `Enter ${filterDef.label}...`}
            className="bp5-dark w-48"
            small
            disabled={disabled}
          />
        </div>
      )

    case 'datetime':
      return (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300 font-medium">
            {filterDef.label}:
          </span>
          <DateInput
            value={value ? new Date(value) : null}
            onChange={(date) => handleChange(date?.toISOString())}
            placeholder={filterDef.label}
            className="bp5-dark"
            timePrecision="second"
            formatDate={(date) => date.toLocaleString()}
            parseDate={(str) => new Date(str)}
            disabled={disabled}
            popoverProps={{ position: 'bottom' }}
          />
          {value && (
            <Button
              icon="cross"
              minimal
              small
              onClick={() => handleChange(undefined)}
            />
          )}
        </div>
      )

    case 'tag_builder':
      return (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300 font-medium">
            {filterDef.label}:
          </span>
          <TagInput
            values={value || []}
            onChange={(values) => handleChange(values.length > 0 ? values : undefined)}
            placeholder={filterDef.placeholder || 'Add tags...'}
            className="bp5-dark w-64"
            tagProps={{ minimal: true }}
            disabled={disabled}
          />
        </div>
      )

    default:
      return null
  }
}

/**
 * Time range selector with schema-defined shortcuts
 */
export function TimeRangeFilter({ 
  value, 
  onChange, 
  shortcuts = [] 
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-300 font-medium">Time Range:</span>
      <HTMLSelect
        value={value || shortcuts[0]?.value || 'now-1h'}
        onChange={(e) => onChange('time_range', e.target.value)}
        className="bp5-dark"
      >
        {shortcuts.map(shortcut => (
          <option key={shortcut.value} value={shortcut.value}>
            {shortcut.label}
          </option>
        ))}
      </HTMLSelect>
    </div>
  )
}

/**
 * Sort selector with schema-defined options
 */
export function SortFilter({ 
  value, 
  onChange, 
  sortOptions = [],
  currentLogType = null
}) {
  // Filter sort options based on current log type
  const filteredOptions = sortOptions.filter(opt => 
    !opt.applies_to || !currentLogType || opt.applies_to.includes(currentLogType)
  )

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-300 font-medium">Sort:</span>
      <HTMLSelect
        value={value || '-timestamp'}
        onChange={(e) => onChange('sort', e.target.value)}
        className="bp5-dark"
      >
        {filteredOptions.map(opt => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </HTMLSelect>
    </div>
  )
}

/**
 * Page size selector with schema-defined options
 */
export function PageSizeFilter({ 
  value, 
  onChange, 
  pageSizes = [25, 50, 100, 250, 500, 1000]
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-300 font-medium">Per Page:</span>
      <HTMLSelect
        value={value || 100}
        onChange={(e) => onChange('page_size', parseInt(e.target.value))}
        className="bp5-dark"
      >
        {pageSizes.map(size => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </HTMLSelect>
    </div>
  )
}