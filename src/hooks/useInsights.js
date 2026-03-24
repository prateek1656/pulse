import { useQuery } from '@tanstack/react-query'
import {
  getDataQualityOverview,
  getEntityCompleteness,
  getDuplicateSummary,
  getDuplicateDetail,
  getIntegrityIssuesDetail,
  getDataInsights,
  getDataQualityTrends,
} from '../api/insightsApi'

export const QUERY_KEYS = {
  all: ['insights'],
  overview: () => [...QUERY_KEYS.all, 'overview'],
  completeness: (params) => [...QUERY_KEYS.all, 'completeness', params],
  duplicateSummary: () => [...QUERY_KEYS.all, 'duplicates', 'summary'],
  duplicateDetail: (params) => [...QUERY_KEYS.all, 'duplicates', 'detail', params],
  integrityIssues: (params) => [...QUERY_KEYS.all, 'integrity-issues', params],
  insights: () => [...QUERY_KEYS.all, 'dashboard'],
  trends: (params) => [...QUERY_KEYS.all, 'trends', params],
}

/**
 * Hook to fetch data quality overview
 */
export const useDataQualityOverview = () => {
  return useQuery({
    queryKey: QUERY_KEYS.overview(),
    queryFn: getDataQualityOverview,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Auto-refetch every 5 minutes
  })
}

/**
 * Hook to fetch entity completeness details
 */
export const useEntityCompleteness = (params) => {
  return useQuery({
    queryKey: QUERY_KEYS.completeness(params),
    queryFn: () => getEntityCompleteness(params),
    enabled: !!params?.entity, // Only fetch when entity is specified
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Hook to fetch duplicate detection summary
 */
export const useDuplicateSummary = () => {
  return useQuery({
    queryKey: QUERY_KEYS.duplicateSummary(),
    queryFn: getDuplicateSummary,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  })
}

/**
 * Hook to fetch duplicate detail
 */
export const useDuplicateDetail = (params) => {
  return useQuery({
    queryKey: QUERY_KEYS.duplicateDetail(params),
    queryFn: () => getDuplicateDetail(params),
    enabled: !!params?.entity, // Only fetch when entity is specified
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Hook to fetch data integrity issues detail
 */
export const useIntegrityIssuesDetail = (params = {}) => {
  return useQuery({
    queryKey: QUERY_KEYS.integrityIssues(params),
    queryFn: () => getIntegrityIssuesDetail(params),
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000, // Auto-refetch every 5 minutes
  })
}

/**
 * Hook to fetch data insights dashboard
 */
export const useDataInsights = () => {
  return useQuery({
    queryKey: QUERY_KEYS.insights(),
    queryFn: getDataInsights,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  })
}

/**
 * Hook to fetch data quality trends
 */
export const useDataQualityTrends = (params = { days: 30 }) => {
  return useQuery({
    queryKey: QUERY_KEYS.trends(params),
    queryFn: () => getDataQualityTrends(params),
    staleTime: 5 * 60 * 1000,
  })
}
