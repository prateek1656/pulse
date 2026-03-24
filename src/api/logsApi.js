/**
 * Logs API Service
 *
 * All API endpoints for log management - aligned with Django backend
 */

import apiClient from './client';

/**
 * Fetch log schema from API
 * GET /api/pulse/logs/schema
 *
 * Returns available filter options with current counts from database,
 * sorting options, presets, time shortcuts, and export configuration
 *
 * @returns {Promise} Schema object with filters, sorting, presets, etc.
 */
export const fetchLogSchema = async () => {
  const response = await apiClient.get('/api/pulse/logs/schema');
  return response.data;
};

/**
 * Query logs with advanced filtering
 * POST /api/pulse/logs/query
 *
 * @param {Object} filters - Query filters
 * @param {string[]} [filters.level] - Log levels (DEBUG, INFO, WARNING, ERROR, CRITICAL)
 * @param {string} [filters.source] - Source/component name
 * @param {string} [filters.pipeline_id] - Pipeline UUID
 * @param {string[]} [filters.tags] - Tags to filter by (e.g., ["source:practo", "status:success"])
 * @param {string} [filters.search] - Search term for message (min 3 chars)
 * @param {string} [filters.time_start] - Start time (ISO 8601 or shortcut like "now-1h")
 * @param {string} [filters.time_end] - End time (ISO 8601)
 * @param {number} [filters.page] - Page number
 * @param {number} [filters.page_size] - Results per page (default: 100, max: 1000)
 * @param {string} [filters.sort] - Sort field (default: -timestamp)
 * @returns {Promise} Paginated log results with count, next, previous
 */
export const queryLogs = async (filters = {}) => {
  const response = await apiClient.post('/api/pulse/logs/query', filters);
  return response.data;
};

/**
 * Get detailed information for a specific log entry
 * GET /api/pulse/logs/<log_id>/
 *
 * @param {string} logId - Log entry UUID
 * @returns {Promise} Log entry details with full context
 */
export const getLogDetail = async (logId) => {
  const response = await apiClient.get(`/api/pulse/logs/${logId}/`);
  return response.data;
};

/**
 * Get recent error logs
 * GET /api/pulse/logs/errors/recent
 *
 * @param {Object} params - Query parameters
 * @param {number} [params.hours=1] - Time range in hours
 * @param {string} [params.source] - Filter by source/component
 * @param {number} [params.limit=100] - Maximum number of errors
 * @returns {Promise} Recent errors with count and time_range_hours
 */
export const getRecentErrors = async (params = {}) => {
  const response = await apiClient.get('/api/pulse/logs/errors/recent', { params });
  return response.data;
};

/**
 * Get log statistics and aggregations
 * GET /api/pulse/logs/stats
 *
 * @param {Object} params - Query parameters
 * @param {number} [params.hours=1] - Time range in hours
 * @returns {Promise} Log statistics including total, by_level, by_source, error_rate, top_errors
 */
export const getLogStats = async (params = {}) => {
  const response = await apiClient.get('/api/pulse/logs/stats', { params });
  return response.data;
};

/**
 * Export logs to JSON or CSV format
 * POST /api/pulse/logs/export
 *
 * @param {Object} exportConfig - Export configuration
 * @param {string} exportConfig.format - Export format (json or csv)
 * @param {string[]} [exportConfig.level] - Log levels to export
 * @param {string} [exportConfig.source] - Filter by source/component
 * @param {string} [exportConfig.pipeline_id] - Filter by pipeline
 * @param {string} [exportConfig.time_start] - Start time (ISO 8601)
 * @param {string} [exportConfig.time_end] - End time (ISO 8601)
 * @param {number} [exportConfig.limit=10000] - Maximum logs to export (max: 10000)
 * @returns {Promise} Exported data (triggers browser download)
 */
export const exportLogs = async (exportConfig) => {
  const response = await apiClient.post('/api/pulse/logs/export', exportConfig, {
    responseType: exportConfig.format === 'csv' ? 'blob' : 'json',
  });

  // If CSV, handle blob download
  if (exportConfig.format === 'csv') {
    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `logs_export_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    return { success: true };
  }

  // If JSON, handle JSON download
  if (exportConfig.format === 'json') {
    const dataStr = JSON.stringify(response.data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `logs_export_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    return { success: true };
  }

  return response.data;
};

/**
 * Delete logs older than specified days
 * DELETE /api/pulse/logs/cleanup
 *
 * @param {Object} params - Query parameters
 * @param {number} params.days - Delete logs older than this many days (minimum: 7)
 * @returns {Promise} Cleanup result with deleted_count
 */
export const cleanupOldLogs = async (params) => {
  const response = await apiClient.delete('/api/pulse/logs/cleanup', { params });
  return response.data;
};

// Export all as default object
export default {
  fetchLogSchema,
  queryLogs,
  getLogDetail,
  getRecentErrors,
  getLogStats,
  exportLogs,
  cleanupOldLogs,
};

