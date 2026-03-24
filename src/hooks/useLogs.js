/**
 * Custom React Query Hooks for Logs
 *
 * Provides data fetching, caching, and mutations for log operations
 * Aligned with new Django backend API structure
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useCallback, useRef, useEffect } from 'react';
import {
  fetchLogSchema,
  queryLogs,
  getLogDetail,
  getRecentErrors,
  getLogStats,
  exportLogs,
  cleanupOldLogs,
} from '../api/logsApi';

// Query keys for caching and invalidation
export const LOG_QUERY_KEYS = {
  all: ['logs'],
  schema: () => ['logSchema'],
  lists: () => [...LOG_QUERY_KEYS.all, 'list'],
  list: (filters) => [...LOG_QUERY_KEYS.lists(), { filters }],
  details: () => [...LOG_QUERY_KEYS.all, 'detail'],
  detail: (id) => [...LOG_QUERY_KEYS.details(), id],
  errors: () => [...LOG_QUERY_KEYS.all, 'errors'],
  recentErrors: (params) => [...LOG_QUERY_KEYS.errors(), 'recent', params],
  stats: (params) => [...LOG_QUERY_KEYS.all, 'stats', params],
};

/**
 * Hook to fetch and cache log schema
 * Schema includes filter definitions, sort options, presets, time shortcuts, etc.
 */
export const useLogSchema = () => {
  return useQuery({
    queryKey: LOG_QUERY_KEYS.schema(),
    queryFn: fetchLogSchema,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    refetchOnWindowFocus: false,
  });
};



/**
 * Hook for fetching logs with filtering, pagination, and load more functionality
 * Works with the new Django backend POST /api/pulse/logs/query endpoint
 *
 * @param {Object} options - Configuration options
 * @param {number} [options.page_size=100] - Items per page
 * @param {string[]} [options.level] - Filter by level (array)
 * @param {string} [options.source] - Filter by source/component
 * @param {string} [options.pipeline_id] - Filter by pipeline ID
 * @param {string[]} [options.tags] - Filter by tags
 * @param {string} [options.search] - Search term
 * @param {string} [options.time_start] - Start date filter (ISO or shortcut)
 * @param {string} [options.time_end] - End date filter (ISO)
 * @param {string} [options.sort='-timestamp'] - Sort field
 * @param {number} [options.refetchInterval=0] - Auto-refresh interval (0 to disable)
 * @returns {Object} Logs list with pagination controls
 */
export function useDetailedLogs(options = {}, queryOptions = {}) {
  const {
    page_size = 100,
    level,
    source,
    pipeline_id,
    tags,
    search,
    time_start,
    time_end,
    sort = '-timestamp',
    refetchInterval = 0,
  } = options;

  const [logs, setLogs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const pollTimeoutRef = useRef(null);
  const isInitialMount = useRef(true);
  const fetchLogsRef = useRef(null);

  // Create a stable filter string to detect when filters actually change
  const filterKey = JSON.stringify({
    page_size, level, source, pipeline_id, tags, search, time_start, time_end, sort
  });

  const fetchLogs = useCallback(async (page = 1, append = false, prepend = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else if (!prepend) {
        setLoading(true);
      }
      setError(null);

      const params = {
        page,
        page_size,
        sort,
        ...(level && { level }),
        ...(source && { source }),
        ...(pipeline_id && { pipeline_id }),
        ...(tags && { tags }),
        ...(search && { search }),
        ...(time_start && { time_start }),
        ...(time_end && { time_end }),
      };

      const response = await queryLogs(params);
      const newLogs = response.results || [];

      if (prepend) {
        // For live updates: only add NEW logs that aren't already in the list
        setLogs(prev => {
          const existingIds = new Set(prev.map(log => log.log_id));
          const uniqueNewLogs = newLogs.filter(log => !existingIds.has(log.log_id));
          return [...uniqueNewLogs, ...prev];
        });
      } else if (append) {
        // For load more: append to the end
        setLogs(prev => [...prev, ...newLogs]);
        setCurrentPage(page);
      } else {
        // For initial load or manual refresh: replace all
        setLogs(newLogs);
        setCurrentPage(page);
        setPagination({
          count: response.count,
          next: response.next,
          previous: response.previous,
        });
      }

      setLoading(false);
      setLoadingMore(false);
    } catch (err) {
      console.error('Error fetching logs:', err);
      setError(err.message || 'Failed to fetch logs');
      setLoading(false);
      setLoadingMore(false);
    }
  }, [page_size, level, source, pipeline_id, tags, search, time_start, time_end, sort]);

  // Keep ref up to date
  useEffect(() => {
    fetchLogsRef.current = fetchLogs;
  }, [fetchLogs]);

  const loadMore = useCallback(async () => {
    if (pagination.next && !loadingMore) {
      await fetchLogs(currentPage + 1, true, false);
    }
  }, [fetchLogs, currentPage, pagination.next, loadingMore]);

  const refetch = useCallback(async () => {
    setCurrentPage(1);
    setLogs([]);
    await fetchLogs(1, false, false);
  }, [fetchLogs]);

  // Effect for initial load and filter changes
  useEffect(() => {
    // Reset to page 1 and fetch when filters change
    setCurrentPage(1);
    setLogs([]);
    fetchLogs(1, false, false);
    isInitialMount.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]); // Only re-run when filter key changes

  // Separate effect for polling (live mode)
  useEffect(() => {
    // Don't start polling until initial mount is done
    if (isInitialMount.current) {
      return;
    }

    if (refetchInterval > 0) {
      const poll = () => {
        pollTimeoutRef.current = setTimeout(async () => {
          // Fetch only page 1 and PREPEND new logs (don't replace)
          // Use ref to avoid recreating timeout when fetchLogs changes
          if (fetchLogsRef.current) {
            await fetchLogsRef.current(1, false, true);
          }
          poll();
        }, refetchInterval);
      };
      poll();
    }

    return () => {
      if (pollTimeoutRef.current) {
        clearTimeout(pollTimeoutRef.current);
      }
    };
  }, [refetchInterval]); // Only depend on refetchInterval, not fetchLogs

  return {
    logs,
    pagination,
    currentPage,
    isLoading: loading,
    loadingMore,
    error,
    refetch,
    loadMore,
    hasMore: !!pagination.next,
  };
}

/**
 * Hook to get a specific log detail
 * 
 * @param {string} logId - Log entry UUID
 * @param {Object} options - React Query options
 * @returns {Object} Query result with log details
 */
export const useLogDetail = (logId, options = {}) => {
  return useQuery({
    queryKey: LOG_QUERY_KEYS.detail(logId),
    queryFn: () => getLogDetail(logId),
    enabled: !!logId, // Only fetch if logId is provided
    staleTime: 60000, // 1 minute
    ...options,
  });
};

/**
 * Hook to get recent errors
 * 
 * @param {Object} params - Query parameters (hours, component, limit)
 * @param {Object} options - React Query options
 * @returns {Object} Query result with recent errors
 */
export const useRecentErrors = (params = { hours: 1 }, options = {}) => {
  return useQuery({
    queryKey: LOG_QUERY_KEYS.recentErrors(params),
    queryFn: () => getRecentErrors(params),
    staleTime: 10000, // 10 seconds (errors need to be fresh)
    refetchInterval: 30000, // Auto-refetch every 30 seconds
    ...options,
  });
};

/**
 * Hook to get log statistics
 * 
 * @param {Object} params - Query parameters (hours)
 * @param {Object} options - React Query options
 * @returns {Object} Query result with log stats
 */
export const useLogStats = (params = { hours: 1 }, options = {}) => {
  return useQuery({
    queryKey: LOG_QUERY_KEYS.stats(params),
    queryFn: () => getLogStats(params),
    staleTime: 10000, // 10 seconds
    refetchInterval: 30000, // Auto-refetch every 30 seconds
    ...options,
  });
};

/**
 * Hook to export logs
 *
 * @returns {Object} Mutation object with mutate function
 */
export const useExportLogs = () => {
  return useMutation({
    mutationFn: (exportConfig) => exportLogs(exportConfig),
    onSuccess: () => {
      console.log('Logs exported successfully');
    },
    onError: (error) => {
      console.error('Failed to export logs:', error);
    },
  });
};

/**
 * Hook to cleanup old logs
 * 
 * @returns {Object} Mutation object with mutate function
 */
export const useCleanupLogs = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (params) => cleanupOldLogs(params),
    onSuccess: () => {
      // Invalidate all log queries after cleanup
      queryClient.invalidateQueries({ queryKey: LOG_QUERY_KEYS.all });
      console.log('Old logs cleaned up successfully');
    },
    onError: (error) => {
      console.error('Failed to cleanup logs:', error);
    },
  });
};

/**
 * Hook to manually refetch logs
 * Useful for refresh buttons
 */
export const useRefreshLogs = () => {
  const queryClient = useQueryClient();
  
  return () => {
    queryClient.invalidateQueries({ queryKey: LOG_QUERY_KEYS.all });
  };
};

// Export all hooks
export default {
  useLogSchema,
  useDetailedLogs,
  useLogDetail,
  useRecentErrors,
  useLogStats,
  useExportLogs,
  useCleanupLogs,
  useRefreshLogs,
};

