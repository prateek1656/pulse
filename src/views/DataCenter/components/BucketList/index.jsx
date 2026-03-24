import { useState } from 'react';
import { Icon, InputGroup, Tag, ProgressBar, Spinner, Button } from '@blueprintjs/core';
import { getStatusIcon, getStatusColor, getPriorityColor } from '../../constants';
import FilterPanel from './FilterPanel';

export default function BucketList({
  buckets,
  selectedBucket,
  onSelectBucket,
  searchQuery,
  onSearchChange,
  filterSchema,
  filters,
  onFilterChange,
  schemaLoading = false,
  loading = false,
  loadingMore = false,
  error = null,
  onRefresh,
  onLoadMore,
  hasMore = false,
  totalCount = 0,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={`border-r border-gray-800 bg-gray-900/30 flex flex-col shrink-0 relative transition-all duration-300 ${isCollapsed ? 'w-12' : 'w-96'}`}>
      <div className={`border-b border-gray-800 shrink-0 sticky top-0 z-50 bg-gray-900 transition-all duration-300 ${isCollapsed ? 'p-2' : 'p-4 space-y-3'}`}>
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between mb-2'}`}>
          {!isCollapsed && <h3 className="text-sm font-semibold text-gray-400">Buckets</h3>}
          <div className="flex items-center gap-1">
            <Button
              small
              minimal
              icon={isCollapsed ? "chevron-right" : "chevron-left"}
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="bp5-dark"
              title={isCollapsed ? "Expand bucket list" : "Collapse bucket list"}
            />
            {!isCollapsed && onRefresh && (
              <Button
                small
                minimal
                icon="refresh"
                onClick={onRefresh}
                disabled={loading}
                className="bp5-dark"
              />
            )}
          </div>
        </div>
        {!isCollapsed && (
          <>
            <InputGroup
              leftIcon="search"
              placeholder="Search buckets..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="bp5-dark"
              small
            />
            <FilterPanel
              schema={filterSchema}
              filters={filters}
              onFilterChange={onFilterChange}
              loading={schemaLoading}
            />
          </>
        )}
      </div>

      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto z-0">
        {error && (
          <div className="p-4">
            <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <Icon icon="error" size={16} className="text-red-400" />
                <span className="text-sm font-semibold text-red-400">Error Loading Buckets</span>
              </div>
              <p className="text-xs text-red-300">{error}</p>
              {onRefresh && (
                <Button
                  small
                  minimal
                  intent="danger"
                  icon="refresh"
                  text="Retry"
                  onClick={onRefresh}
                  className="mt-2"
                />
              )}
            </div>
          </div>
        )}

        {loading && !error && buckets.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Spinner size={32} className="mb-2" />
              <p className="text-sm text-gray-500">Loading buckets...</p>
            </div>
          </div>
        )}

        {!loading && !error && buckets.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 ">
            <div className="text-center">
              <Icon icon="inbox" size={32} className="mb-2 opacity-50" />
              <p className="text-sm">No buckets found</p>
            </div>
          </div>
        ) : !error && buckets.length > 0 && (
          <>
            <div className="p-3 space-y-2">
              {buckets.map((bucket) => (
                <div
                  key={bucket.id}
                  onClick={() => onSelectBucket(bucket)}
                  className={`border rounded-lg p-3 cursor-pointer transition-all ${
                    selectedBucket?.id === bucket.id
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Icon icon={getStatusIcon(bucket.status)} size={14} className={getStatusColor(bucket.status)} />
                      <code className="text-xs text-gray-400 font-mono">{bucket.id.slice(0, 8)}</code>
                    </div>
                    <Tag minimal small className={getPriorityColor(bucket.priority)}>
                      {bucket.priority}
                    </Tag>
                  </div>

                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    {bucket.data_types && bucket.data_types.length > 0 ? (
                      bucket.data_types.map((dataType) => (
                        <Tag key={dataType} minimal small intent="primary">
                          {dataType}
                        </Tag>
                      ))
                    ) : (
                      <Tag minimal small intent="primary">
                        {bucket.type}
                      </Tag>
                    )}
                    <span className="text-xs text-gray-500">·</span>
                    <span className="text-xs text-gray-400 font-mono">{bucket.operations} ops</span>
                    <span className="text-xs text-gray-500">·</span>
                    <span className="text-xs text-gray-500">{bucket.created}</span>
                  </div>

                  {bucket.status === 'processing' && bucket.progress && (
                    <div className="space-y-1">
                      <ProgressBar
                        value={bucket.progress / 100}
                        intent="primary"
                        stripes
                        animate
                        className="mb-1"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{bucket.progress}% complete</span>
                        <span>{bucket.estimated_time}s remaining</span>
                      </div>
                    </div>
                  )}

                  {bucket.status === 'failed' && (
                    <div className="flex items-start gap-2 mt-2">
                      <Icon icon="error" size={12} className="text-red-400 mt-0.5 shrink-0" />
                      <span className="text-xs text-red-400 line-clamp-1">{bucket.error}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-800">
                    <span className="text-xs text-gray-600 font-mono">{bucket.source}</span>
                    <Icon icon="chevron-right" size={14} className="text-gray-600" />
                  </div>
                </div>
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && onLoadMore && (
              <div className="p-3 border-t border-gray-800">
                <Button
                  fill
                  intent="primary"
                  icon={loadingMore ? undefined : 'more'}
                  onClick={onLoadMore}
                  disabled={loadingMore}
                  className="bp5-dark"
                >
                  {loadingMore ? (
                    <div className="flex items-center justify-center gap-2">
                      <Spinner size={16} />
                      <span>Loading more...</span>
                    </div>
                  ) : (
                    <span>
                      Load More ({buckets.length} of {totalCount})
                    </span>
                  )}
                </Button>
                <div className="text-center text-xs text-gray-500 mt-2">
                  Showing {buckets.length} of {totalCount} buckets
                </div>
              </div>
            )}

            {!hasMore && buckets.length > 0 && (
              <div className="p-3 border-t border-gray-800 text-center">
                <div className="text-xs text-gray-500">
                  All {buckets.length} buckets loaded
                </div>
              </div>
            )}
          </>
        )}
        </div>
      )}
    </div>
  );
}

