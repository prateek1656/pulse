import { Button, ButtonGroup, Tag, Spinner, Collapse, Icon } from '@blueprintjs/core'
import { useState, useMemo } from 'react'
import { useLogSchema, useExportLogs } from '../../../../hooks/useLogs'
import { getPresets, getTimeShortcuts, parseTimeShortcut, getSortOptions, getPaginationConfig } from '../../../../utils/logHelpers'
import DynamicFilter, { TimeRangeFilter, SortFilter, PageSizeFilter } from "./../../../../components/layout/DynamicFilter"

const matchesPreset = (currentFilters, presetQuery) => {
  const presetKeys = Object.keys(presetQuery).filter(k => k !== 'sort')

  if (presetKeys.length === 0) {
    const filterKeys = Object.keys(currentFilters).filter(k =>
      k !== 'page_size' && k !== 'sort' && k !== 'time_range'
    )
    return filterKeys.length === 0
  }

  return presetKeys.every(key => {
    const presetVal = presetQuery[key]
    const filterVal = currentFilters[key]

    if (Array.isArray(presetVal) && Array.isArray(filterVal)) {
      return presetVal.length === filterVal.length &&
        presetVal.every(v => filterVal.includes(v))
    }
    return presetVal === filterVal
  })
}

export default function FilterBar({
  filters,
  onFiltersChange,
  onRefresh,
  isLoading
}) {
  const [showFilters, setShowFilters] = useState(false)

  const { data: schema, isLoading: schemaLoading } = useLogSchema()
  const exportMutation = useExportLogs()

  const presets = useMemo(() => getPresets(schema), [schema])
  const timeShortcuts = useMemo(() => getTimeShortcuts(schema), [schema])
  const sortOptions = useMemo(() => getSortOptions(schema), [schema])
  const paginationConfig = useMemo(() => getPaginationConfig(schema), [schema])

  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    })
  }

  const handlePresetClick = (preset) => {
    const newFilters = {
      page_size: filters.page_size,
      sort: filters.sort
    }

    // Process preset query
    Object.entries(preset.query).forEach(([key, value]) => {
      // Handle time shortcuts
      if (key === 'time_start' && typeof value === 'string' && value.startsWith('now-')) {
        newFilters.time_start = parseTimeShortcut(value)
        newFilters.time_range = value
      } else {
        newFilters[key] = value
      }
    })

    onFiltersChange(newFilters)
  }

  const handleTimeRangeChange = (key, value) => {
    // Convert shortcut to actual time_start
    const timeStart = parseTimeShortcut(value)
    onFiltersChange({
      ...filters,
      time_start: timeStart,
      time_end: undefined, // Clear end time for relative ranges
      time_range: value // Store the shortcut for display
    })
  }

  const handleExport = () => {
    const exportConfig = schema?.export || {}
    exportMutation.mutate({
      format: 'csv',
      ...filters,
      limit: exportConfig.max_records || 10000
    })
  }

  const handleClearAll = () => {
    onFiltersChange({
      page_size: filters.page_size,
      sort: filters.sort
    })
  }

  // Get active filter keys (excluding pagination and sort)
  const activeFilterKeys = Object.keys(filters).filter(key =>
    !['page_size', 'sort', 'time_range'].includes(key) && filters[key] !== undefined
  )


  if (schemaLoading) {
    return (
      <div className="bg-gray-900 border-b border-gray-800 p-4 shrink-0 flex items-center justify-center">
        <Spinner size={20} />
        <span className="ml-2 text-gray-400">Loading filters...</span>
      </div>
    )
  }

  return (
    <div className="bg-gray-900 border-b border-gray-800 p-4 shrink-0">
      {/* Active Filters Header - Collapsible Trigger */}
      <div 
        className="flex items-center justify-between cursor-pointer hover:bg-gray-800 -mx-2 px-2 py-2 rounded transition-colors"
        onClick={() => setShowFilters(!showFilters)}
      >
        <div className="flex items-center gap-2 flex-wrap flex-1">
          <Icon 
            icon={showFilters ? "chevron-down" : "chevron-right"} 
            className="text-gray-400"
          />
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
            Filters:
          </span>
          
          {activeFilterKeys.length === 0 ? (
            <span className="text-sm text-gray-500 italic">
              No active filters, click to expand and select filters
            </span>
          ) : (
            <>
              {activeFilterKeys.map(key => {
                const filterDef = schema?.filters?.[key]
                if (!filterDef) return null

                const value = filters[key]
                let displayValue = value

                if (Array.isArray(value)) {
                  displayValue = value.join(', ')
                } else if (key === 'time_start' || key === 'time_end') {
                  displayValue = new Date(value).toLocaleString()
                }

                return (
                  <Tag
                    key={key}
                    intent="primary"
                    onRemove={(e) => {
                      e.stopPropagation()
                      handleFilterChange(key, undefined)
                    }}
                    className="font-medium"
                  >
                    {filterDef.label}: {displayValue}
                  </Tag>
                )
              })}
              <Button
                minimal
                small
                text="Clear All"
                intent="danger"
                onClick={(e) => {
                  e.stopPropagation()
                  handleClearAll()
                }}
              />
            </>
          )}
        </div>
        
        <div className="flex items-center gap-2 ml-4">
          {isLoading && <Spinner size={16} className="text-blue-400" />}
          <Button
            icon="refresh"
            small
            intent="none"
            onClick={(e) => {
              e.stopPropagation()
              onRefresh()
            }}
            disabled={isLoading}
          />
          <Button
            icon="export"
            text="Export CSV"
            small
            intent="success"
            onClick={(e) => {
              e.stopPropagation()
              handleExport()
            }}
            loading={exportMutation.isPending}
          />
        </div>
      </div>

      {/* Collapsible Filter Controls */}
      <Collapse isOpen={showFilters}>
        <div className="mt-4 space-y-3">
          {/* Preset Buttons */}
          {presets.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider mr-2">
                Quick Filters:
              </span>
              <ButtonGroup>
                {presets.map(preset => (
                  <Button
                    key={preset.id}
                    icon={preset.icon}
                    text={preset.label}
                    small
                    onClick={() => handlePresetClick(preset)}
                    intent={matchesPreset(filters, preset.query) ? 'primary' : 'none'}
                  />
                ))}
              </ButtonGroup>
            </div>
          )}

          {/* Core Filters Row */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Level Filter - MultiSelect */}
            {schema?.filters?.level && (
              <DynamicFilter
                filterKey="level"
                filterDef={schema.filters.level}
                value={filters.level}
                onChange={handleFilterChange}
              />
            )}

            {/* Source Filter (replaces component) */}
            {schema?.filters?.source && (
              <DynamicFilter
                filterKey="source"
                filterDef={schema.filters.source}
                value={filters.source}
                onChange={handleFilterChange}
              />
            )}

            {/* Time Range with shortcuts */}
            {timeShortcuts.length > 0 && (
              <TimeRangeFilter
                value={filters.time_range || 'now-1h'}
                onChange={handleTimeRangeChange}
                shortcuts={timeShortcuts}
              />
            )}

            {/* Sort */}
            {sortOptions.length > 0 && (
              <SortFilter
                value={filters.sort}
                onChange={handleFilterChange}
                sortOptions={sortOptions}
              />
            )}

            {/* Page Size */}
            {paginationConfig.available_page_sizes && (
              <PageSizeFilter
                value={filters.page_size}
                onChange={handleFilterChange}
                pageSizes={paginationConfig.available_page_sizes}
              />
            )}

            {/* Search Filter */}
            {schema?.filters?.search && (
              <DynamicFilter
                filterKey="search"
                filterDef={schema.filters.search}
                value={filters.search}
                onChange={handleFilterChange}
              />
            )}

            {/* Pipeline ID Filter */}
            {schema?.filters?.pipeline_id && (
              <DynamicFilter
                filterKey="pipeline_id"
                filterDef={schema.filters.pipeline_id}
                value={filters.pipeline_id}
                onChange={handleFilterChange}
              />
            )}

            {/* Tags Filter */}
            {schema?.filters?.tags && (
              <DynamicFilter
                filterKey="tags"
                filterDef={schema.filters.tags}
                value={filters.tags}
                onChange={handleFilterChange}
              />
            )}

            {/* Time Start */}
            {schema?.filters?.time_start && (
              <DynamicFilter
                filterKey="time_start"
                filterDef={schema.filters.time_start}
                value={filters.time_start}
                onChange={handleFilterChange}
              />
            )}

            {/* Time End */}
            {schema?.filters?.time_end && (
              <DynamicFilter
                filterKey="time_end"
                filterDef={schema.filters.time_end}
                value={filters.time_end}
                onChange={handleFilterChange}
              />
            )}
          </div>
        </div>
      </Collapse>
    </div>
  )
}