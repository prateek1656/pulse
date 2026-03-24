/**
 * TanStack Query hooks for ATLAS API
 * Provides caching, refetching, and state management for all ATLAS endpoints
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import atlasApi from '../api/atlasApi';

// Query keys for cache management
export const atlasKeys = {
  all: ['atlas'],
  models: () => [...atlasKeys.all, 'models'],
  modelSchema: (modelName) => [...atlasKeys.all, 'model-schema', modelName],
  records: (modelName, params) => [...atlasKeys.all, 'records', modelName, params],
  record: (modelName, recordId) => [...atlasKeys.all, 'record', modelName, recordId],
  history: (modelName, recordId) => [...atlasKeys.all, 'history', modelName, recordId],
  audit: (modelName, recordId) => [...atlasKeys.all, 'audit', modelName, recordId],
  diff: (modelName, recordId, from, to) => [...atlasKeys.all, 'diff', modelName, recordId, from, to],
  health: () => [...atlasKeys.all, 'health'],
  scriptAnalytics: (days) => [...atlasKeys.all, 'script-analytics', days],
  anomalies: () => [...atlasKeys.all, 'anomalies'],
  completeness: (modelName) => [...atlasKeys.all, 'completeness', modelName],
};

// ============================================================================
// MODEL DISCOVERY HOOKS
// ============================================================================

export function useModels() {
  return useQuery({
    queryKey: atlasKeys.models(),
    queryFn: () => atlasApi.getModels(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });
}

export function useModelSchema(modelName) {
  return useQuery({
    queryKey: atlasKeys.modelSchema(modelName),
    queryFn: () => atlasApi.getModelSchema(modelName),
    enabled: !!modelName,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// ============================================================================
// DATA EXPLORATION HOOKS
// ============================================================================

export function useRecords(modelName, params = {}) {
  return useQuery({
    queryKey: atlasKeys.records(modelName, params),
    queryFn: () => atlasApi.getRecords(modelName, params),
    enabled: !!modelName,
    staleTime: 2 * 60 * 1000, // 2 minutes
    keepPreviousData: true, // Keep old data while fetching new page
  });
}

export function useRecord(modelName, recordId) {
  return useQuery({
    queryKey: atlasKeys.record(modelName, recordId),
    queryFn: () => atlasApi.getRecord(modelName, recordId),
    enabled: !!modelName && !!recordId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useRecordHistory(modelName, recordId) {
  return useQuery({
    queryKey: atlasKeys.history(modelName, recordId),
    queryFn: () => atlasApi.getRecordHistory(modelName, recordId),
    enabled: !!modelName && !!recordId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

export function useRecordAudit(modelName, recordId) {
  return useQuery({
    queryKey: atlasKeys.audit(modelName, recordId),
    queryFn: () => atlasApi.getRecordAudit(modelName, recordId),
    enabled: !!modelName && !!recordId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

export function useRecordDiff(modelName, recordId, fromVersion, toVersion) {
  return useQuery({
    queryKey: atlasKeys.diff(modelName, recordId, fromVersion, toVersion),
    queryFn: () => atlasApi.getRecordDiff(modelName, recordId, fromVersion, toVersion),
    enabled: !!modelName && !!recordId && !!fromVersion && !!toVersion,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// ============================================================================
// SEARCH HOOKS
// ============================================================================

export function useGlobalSearch(query, options = {}, enabled = false) {
  return useQuery({
    queryKey: [...atlasKeys.all, 'global-search', query, options],
    queryFn: () => atlasApi.searchGlobal(query, options),
    enabled: enabled && !!query,
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useAuditSearch(criteria = {}, enabled = false) {
  return useQuery({
    queryKey: [...atlasKeys.all, 'audit-search', criteria],
    queryFn: () => atlasApi.searchAudit(criteria),
    enabled: enabled,
    staleTime: 30 * 1000, // 30 seconds
  });
}

// ============================================================================
// ROLLBACK HOOKS
// ============================================================================

export function usePreviewRollback(modelName, recordId, toVersion) {
  return useQuery({
    queryKey: [...atlasKeys.all, 'rollback-preview', modelName, recordId, toVersion],
    queryFn: () => atlasApi.previewRollback(modelName, recordId, toVersion),
    enabled: !!modelName && !!recordId && !!toVersion,
    staleTime: 0, // Always fresh
  });
}

export function useExecuteRollback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ modelName, recordId, toVersion, reason }) =>
      atlasApi.executeRollback(modelName, recordId, toVersion, reason),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: atlasKeys.record(variables.modelName, variables.recordId) });
      queryClient.invalidateQueries({ queryKey: atlasKeys.history(variables.modelName, variables.recordId) });
      queryClient.invalidateQueries({ queryKey: atlasKeys.audit(variables.modelName, variables.recordId) });
      queryClient.invalidateQueries({ queryKey: atlasKeys.records(variables.modelName) });
      queryClient.invalidateQueries({ queryKey: atlasKeys.health() });
    },
  });
}

export function useBulkRollback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ modelName, criteria, reason }) =>
      atlasApi.executeBulkRollback(modelName, criteria, reason),
    onSuccess: () => {
      // Invalidate all records and health data
      queryClient.invalidateQueries({ queryKey: atlasKeys.all });
    },
  });
}

// ============================================================================
// HEALTH & ANALYTICS HOOKS
// ============================================================================

export function useHealthOverview() {
  return useQuery({
    queryKey: atlasKeys.health(),
    queryFn: () => atlasApi.getHealthOverview(),
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 2 * 60 * 1000, // Auto-refetch every 2 minutes
  });
}

export function useAnomalies() {
  return useQuery({
    queryKey: atlasKeys.anomalies(),
    queryFn: () => atlasApi.getAnomalies(),
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

export function useScriptAnalytics(days = 7) {
  return useQuery({
    queryKey: atlasKeys.scriptAnalytics(days),
    queryFn: () => atlasApi.getScriptAnalytics(days),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useCompleteness(modelName = null) {
  return useQuery({
    queryKey: atlasKeys.completeness(modelName),
    queryFn: () => atlasApi.getCompleteness(modelName),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
