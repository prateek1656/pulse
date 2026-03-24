// useBuckets.js

import { useState, useEffect, useCallback } from 'react';
import * as bucketsApi from '../api/bucketsApi';

/**
 * Hook for bucket overview and stats
 */
export function useBucketOverview() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bucketsApi.getBucketStatusOverview();
      setOverview(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching bucket overview:', err);
      setError(err.message || 'Failed to fetch overview');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await bucketsApi.getBucketStatusOverview();
        if (!cancelled) {
          setOverview(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching bucket overview:', err);
        if (!cancelled) {
          setError(err.message || 'Failed to fetch overview');
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    overview,
    loading,
    error,
    refresh: fetchOverview,
  };
}

/**
 * Hook for filter schema
 */
export function useFilterSchema() {
  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSchema = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bucketsApi.getFilterSchema();
      setSchema(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching filter schema:', err);
      setError(err.message || 'Failed to fetch filter schema');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await bucketsApi.getFilterSchema();
        if (!cancelled) {
          setSchema(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching filter schema:', err);
        if (!cancelled) {
          setError(err.message || 'Failed to fetch filter schema');
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  return { 
    schema, 
    loading, 
    error,
    refresh: fetchSchema,
  };
}

/**
 * Hook for bucket list with filtering and pagination
 */
export function useBucketList(options = {}) {
  const {
    pageSize = 50,
    status,
    dataTypes,
    operationTypes,
    priority,
    sourceScript,
    pipelineId,
    createdAfter,
    createdBefore,
    minOperations,
    maxOperations,
    hasErrors,
    sortBy = 'created_at',
    sortOrder = 'desc',
  } = options;

  const [buckets, setBuckets] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    count: 0,
    page: 1,
    page_size: pageSize,
    total_pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const fetchBuckets = useCallback(async (page = 1, append = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const params = {
        page,
        page_size: pageSize,
        sort_by: sortBy,
        sort_order: sortOrder,
      };

      if (status) params.status = status;
      if (dataTypes) {
        params.data_types = Array.isArray(dataTypes) ? dataTypes.join(',') : dataTypes;
      }
      if (operationTypes) {
        params.operation_types = Array.isArray(operationTypes) 
          ? operationTypes.join(',') 
          : operationTypes;
      }
      if (priority) params.priority = priority;
      if (sourceScript) params.source_script = sourceScript;
      if (pipelineId) params.pipeline_id = pipelineId;
      if (createdAfter) params.created_after = createdAfter;
      if (createdBefore) params.created_before = createdBefore;
      if (minOperations) params.min_operations = minOperations;
      if (maxOperations) params.max_operations = maxOperations;
      if (hasErrors !== undefined) params.has_errors = hasErrors;

      const response = await bucketsApi.listBuckets(params);

      if (append) {
        setBuckets((prev) => [...prev, ...(response.results || [])]);
      } else {
        setBuckets(response.results || []);
      }

      setPagination({
        count: response.count,
        page: response.page,
        page_size: response.page_size,
        total_pages: response.total_pages,
      });
      setCurrentPage(page);
      setLoading(false);
      setLoadingMore(false);
    } catch (err) {
      console.error('Error fetching buckets:', err);
      setError(err.message || 'Failed to fetch buckets');
      setLoading(false);
      setLoadingMore(false);
    }
  }, [
    pageSize,
    status,
    dataTypes,
    operationTypes,
    priority,
    sourceScript,
    pipelineId,
    createdAfter,
    createdBefore,
    minOperations,
    maxOperations,
    hasErrors,
    sortBy,
    sortOrder,
  ]);

  const loadMore = useCallback(async () => {
    if (currentPage < pagination.total_pages && !loadingMore) {
      await fetchBuckets(currentPage + 1, true);
    }
  }, [fetchBuckets, currentPage, pagination.total_pages, loadingMore]);

  const refresh = useCallback(async () => {
    setCurrentPage(1);
    setBuckets([]);
    await fetchBuckets(1, false);
  }, [fetchBuckets]);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        setCurrentPage(1);
        setBuckets([]);

        const params = {
          page: 1,
          page_size: pageSize,
          sort_by: sortBy,
          sort_order: sortOrder,
        };

        if (status) params.status = status;
        if (dataTypes) {
          params.data_types = Array.isArray(dataTypes) ? dataTypes.join(',') : dataTypes;
        }
        if (operationTypes) {
          params.operation_types = Array.isArray(operationTypes)
            ? operationTypes.join(',')
            : operationTypes;
        }
        if (priority) params.priority = priority;
        if (sourceScript) params.source_script = sourceScript;
        if (pipelineId) params.pipeline_id = pipelineId;
        if (createdAfter) params.created_after = createdAfter;
        if (createdBefore) params.created_before = createdBefore;
        if (minOperations) params.min_operations = minOperations;
        if (maxOperations) params.max_operations = maxOperations;
        if (hasErrors !== undefined) params.has_errors = hasErrors;

        const response = await bucketsApi.listBuckets(params);

        if (!cancelled) {
          setBuckets(response.results || []);
          setPagination({
            count: response.count,
            page: response.page,
            page_size: response.page_size,
            total_pages: response.total_pages,
          });
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching buckets:', err);
        if (!cancelled) {
          setError(err.message || 'Failed to fetch buckets');
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [
    pageSize,
    status,
    dataTypes,
    operationTypes,
    priority,
    sourceScript,
    pipelineId,
    createdAfter,
    createdBefore,
    minOperations,
    maxOperations,
    hasErrors,
    sortBy,
    sortOrder,
  ]);

  return {
    buckets,
    pagination,
    currentPage,
    loading,
    loadingMore,
    error,
    refresh,
    loadMore,
    hasMore: currentPage < pagination.total_pages,
  };
}

/**
 * Hook for individual bucket details (includes operation preview)
 * The bucket detail API now returns operation_preview directly in the response
 */
export function useBucketDetail(bucketId) {
  const [bucket, setBucket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentOffset, setCurrentOffset] = useState(0);

  const fetchBucketDetail = useCallback(async (offset = 0, limit = 10, append = false) => {
    if (!bucketId) {
      setBucket(null);
      setLoading(false);
      return;
    }

    try {
      if (append) {
        setIsLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const data = await bucketsApi.getBucketDetail(bucketId, {
        operation_offset: offset,
        operation_limit: limit,
      });

      if (append && bucket) {
        // Append new operations to existing ones
        setBucket({
          ...data,
          operation_preview: {
            ...data.operation_preview,
            operations: [
              ...(bucket.operation_preview?.operations || []),
              ...(data.operation_preview?.operations || []),
            ],
          },
        });
      } else {
        // Replace bucket data
        setBucket(data);
      }

      setCurrentOffset(data.operation_preview?.next_offset || offset);
      setLoading(false);
      setIsLoadingMore(false);
    } catch (err) {
      console.error('Error fetching bucket detail:', err);
      setError(err.message || 'Failed to fetch bucket details');
      setLoading(false);
      setIsLoadingMore(false);
    }
  }, [bucketId, bucket]);

  const loadMoreOperations = useCallback(async () => {
    if (!bucket?.operation_preview?.has_more || isLoadingMore) {
      return;
    }

    const nextOffset = bucket.operation_preview.next_offset || currentOffset + 10;
    await fetchBucketDetail(nextOffset, 10, true);
  }, [bucket, currentOffset, isLoadingMore, fetchBucketDetail]);

  const retry = useCallback(async () => {
    if (!bucketId) return;

    try {
      setIsRetrying(true);
      setError(null);
      await bucketsApi.retryBucket(bucketId);
      await fetchBucketDetail();
      setIsRetrying(false);
    } catch (err) {
      console.error('Error retrying bucket:', err);
      setError(err.message || 'Failed to retry bucket');
      setIsRetrying(false);
      throw err;
    }
  }, [bucketId, fetchBucketDetail]);

  const cancel = useCallback(async () => {
    if (!bucketId) return;

    try {
      setIsCancelling(true);
      setError(null);
      await bucketsApi.cancelBucket(bucketId);
      await fetchBucketDetail();
      setIsCancelling(false);
    } catch (err) {
      console.error('Error cancelling bucket:', err);
      setError(err.message || 'Failed to cancel bucket');
      setIsCancelling(false);
      throw err;
    }
  }, [bucketId, fetchBucketDetail]);

  const exportData = useCallback(
    async (format = 'json') => {
      if (!bucketId) return null;

      try {
        setIsExporting(true);
        setError(null);
        const data = await bucketsApi.exportBucketData(bucketId, { format });
        setIsExporting(false);
        return data;
      } catch (err) {
        console.error('Error exporting bucket:', err);
        setError(err.message || 'Failed to export bucket');
        setIsExporting(false);
        throw err;
      }
    },
    [bucketId]
  );

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      if (!bucketId) {
        if (!cancelled) {
          setBucket(null);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setCurrentOffset(0);
        const data = await bucketsApi.getBucketDetail(bucketId, {
          operation_offset: 0,
          operation_limit: 10,
        });
        if (!cancelled) {
          setBucket(data);
          setCurrentOffset(data.operation_preview?.next_offset || 0);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching bucket detail:', err);
        if (!cancelled) {
          setError(err.message || 'Failed to fetch bucket details');
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [bucketId]);

  return {
    bucket,
    loading,
    error,
    refresh: fetchBucketDetail,
    retry,
    cancel,
    exportData,
    isRetrying,
    isCancelling,
    isExporting,
    loadMoreOperations,
    isLoadingMore,
  };
}

/**
 * Hook for processing timeline
 */
export function useProcessingTimeline(options = {}) {
  const { period = 'hour', hours = 24, days = 7 } = options;

  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTimeline = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = { period };
      if (period === 'hour') {
        params.hours = hours;
      } else {
        params.days = days;
      }
      const data = await bucketsApi.getProcessingTimeline(params);
      setTimeline(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching timeline:', err);
      setError(err.message || 'Failed to fetch timeline');
      setLoading(false);
    }
  }, [period, hours, days]);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const params = { period };
        if (period === 'hour') {
          params.hours = hours;
        } else {
          params.days = days;
        }
        const data = await bucketsApi.getProcessingTimeline(params);
        if (!cancelled) {
          setTimeline(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching timeline:', err);
        if (!cancelled) {
          setError(err.message || 'Failed to fetch timeline');
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [period, hours, days]);

  return {
    timeline,
    loading,
    error,
    refresh: fetchTimeline,
  };
}

/**
 * Hook for dependency graph
 */
export function useDependencyGraph(options = {}) {
  const { status, limit = 100 } = options;

  const [graph, setGraph] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGraph = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = { limit };
      if (status) params.status = status;
      const data = await bucketsApi.getDependencyGraph(params);
      setGraph(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching dependency graph:', err);
      setError(err.message || 'Failed to fetch dependency graph');
      setLoading(false);
    }
  }, [status, limit]);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const params = { limit };
        if (status) params.status = status;
        const data = await bucketsApi.getDependencyGraph(params);
        if (!cancelled) {
          setGraph(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching dependency graph:', err);
        if (!cancelled) {
          setError(err.message || 'Failed to fetch dependency graph');
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [status, limit]);

  return {
    graph,
    loading,
    error,
    refresh: fetchGraph,
  };
}

export default {
  useBucketOverview,
  useFilterSchema,
  useBucketList,
  useBucketDetail,
  useProcessingTimeline,
  useDependencyGraph,
};