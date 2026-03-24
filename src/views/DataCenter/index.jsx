import { useState, useEffect } from 'react';
import Header from './components/Header';
import BucketList from './components/BucketList';
import BucketPreview from './components/BucketPreview';
import { useBucketList, useFilterSchema } from '../../hooks/useBuckets';
import * as bucketsApi from '../../api/bucketsApi';

export default function DataCenter() {
  const [selectedBucket, setSelectedBucket] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({});

  // Fetch filter schema
  const {
    schema: filterSchema,
    loading: schemaLoading,
    error: schemaError
  } = useFilterSchema();

  // Handle filter changes
  const handleFilterChange = (filterKey, value) => {
    setFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  // Fetch ALL buckets with optional filtering
  const {
    buckets,
    loading: bucketsLoading,
    loadingMore,
    error: bucketsError,
    refresh: refreshBuckets,
    loadMore,
    hasMore,
    pagination,
  } = useBucketList({
    pageSize: 50,
    status: filters.status,
    dataTypes: filters.data_types,
    operationTypes: filters.operation_types,
    priority: filters.priority,
    sourceScript: filters.source_script,
    pipelineId: filters.pipeline_id,
    createdAfter: filters.created_at?.[0],
    createdBefore: filters.created_at?.[1],
    minOperations: filters.operation_count?.[0],
    maxOperations: filters.operation_count?.[1],
    sortBy: 'created_at',
    sortOrder: 'desc',
  });

  // Fetch overview stats manually
  const fetchStats = async () => {
    try {
      const overview = await bucketsApi.getBucketStatusOverview();

      // Transform to match expected stats format
      const transformedStats = {
        total: overview.summary.total_buckets,
        pending: overview.summary.by_status.pending?.count || 0,
        processing: overview.summary.by_status.processing?.count || 0,
        completed: overview.summary.by_status.completed?.count || 0,
        failed: overview.summary.by_status.failed?.count || 0,
        operations_per_sec: overview.processing_rate.operations_per_second,
      };

      setStats(transformedStats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Fetch stats once on mount
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const overview = await bucketsApi.getBucketStatusOverview();

        // Transform to match expected stats format
        const transformedStats = {
          total: overview.summary.total_buckets,
          pending: overview.summary.by_status.pending?.count || 0,
          processing: overview.summary.by_status.processing?.count || 0,
          completed: overview.summary.by_status.completed?.count || 0,
          failed: overview.summary.by_status.failed?.count || 0,
          operations_per_sec: overview.processing_rate.operations_per_second,
        };

        if (!cancelled) {
          setStats(transformedStats);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Error fetching stats:', error);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  // Transform buckets to match component expectations
  const transformedBuckets = buckets.map((bucket) => {
    // Safely format the date
    let createdTime = 'N/A';
    try {
      if (bucket.created_at) {
        const date = new Date(bucket.created_at);
        if (!isNaN(date.getTime())) {
          const now = new Date();
          const diffMs = now - date;
          const diffMins = Math.floor(diffMs / 60000);
          const diffHours = Math.floor(diffMins / 60);
          const diffDays = Math.floor(diffHours / 24);

          if (diffMins < 1) {
            createdTime = 'just now';
          } else if (diffMins < 60) {
            createdTime = `${diffMins}m ago`;
          } else if (diffHours < 24) {
            createdTime = `${diffHours}h ago`;
          } else {
            createdTime = `${diffDays}d ago`;
          }
        }
      }
    } catch (e) {
      console.error('Error formatting date:', e);
    }

    // Handle data_types array - take first type or join multiple types
    const dataTypes = bucket.data_types || [];
    const displayType = dataTypes.length > 0
      ? (dataTypes.length === 1 ? dataTypes[0] : dataTypes.join(', '))
      : 'unknown';

    // Handle operation_types array
    const operationTypes = bucket.operation_types || [];

    return {
      id: bucket.bucket_id || bucket.id,
      type: displayType,
      data_types: dataTypes,
      operation_types: operationTypes,
      status: bucket.status || 'unknown',
      operations: bucket.operation_count || 0,
      priority: bucket.priority || 'normal',
      created: createdTime,
      source: bucket.source_script || 'unknown',
      error: bucket.has_errors ? 'Has errors' : null,
      retry: bucket.retry_count || 0,
      maxRetry: 3,
      can_retry: bucket.status === 'failed' && bucket.retry_count < 3,
      // Add progress for processing buckets (if available from backend)
      progress: bucket.progress_percent || null,
      estimated_time: bucket.estimated_completion_seconds || null,
      // Keep the raw bucket data for detail view
      _raw: bucket,
    };
  });

  // Client-side search filtering
  const filteredBuckets = transformedBuckets.filter((bucket) => {
    if (searchQuery === '') return true;
    
    const searchLower = searchQuery.toLowerCase();
    return (
      bucket.id.toLowerCase().includes(searchLower) ||
      bucket.source.toLowerCase().includes(searchLower) ||
      bucket.type.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="w-full h-full flex flex-col bg-gray-950 overflow-hidden">
      {/* {stats && <Header stats={stats} onRefresh={fetchStats} />} */}

      <div className="flex flex-1 overflow-hidden">
        <div className='overflow-scroll h-[calc(100vh-50px)]'>
          <BucketList
            buckets={filteredBuckets}
            selectedBucket={selectedBucket}
            onSelectBucket={setSelectedBucket}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterSchema={filterSchema}
            filters={filters}
            onFilterChange={handleFilterChange}
            schemaLoading={schemaLoading}
            loading={bucketsLoading}
            loadingMore={loadingMore}
            error={bucketsError}
            onRefresh={refreshBuckets}
            onLoadMore={loadMore}
            hasMore={hasMore}
            totalCount={pagination.count}
          />
        </div>

        <div className="flex-1 overflow-scroll bg-gray-950 h-[calc(100vh-50px)]">
          <BucketPreview 
            bucket={selectedBucket} 
            onClose={() => setSelectedBucket(null)}
            onRefreshList={refreshBuckets}
          />
        </div>
      </div>
    </div>
  );
}
