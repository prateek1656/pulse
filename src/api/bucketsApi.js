// bucketsApi.js

import apiClient from './client';

/**
 * Get real-time bucket status overview
 * GET /api/buckets/status-overview/
 */
export const getBucketStatusOverview = async () => {
  const response = await apiClient.get('/api/pulse/buckets/status-overview/');
  return response.data;
};

/**
 * Get filter schema with available options
 * GET /api/buckets/filter-schema/
 */
export const getFilterSchema = async () => {
  const response = await apiClient.get('/api/pulse/buckets/filter-schema/');
  return response.data;
};

/**
 * List all buckets with advanced filtering and pagination
 * GET /api/buckets/list/
 */
export const listBuckets = async (params = {}) => {
  const response = await apiClient.get('/api/pulse/buckets/list/', { params });
  return response.data;
};

/**
 * Get detailed information for a specific bucket (includes operation preview)
 * GET /api/buckets/<bucket_id>/
 * @param {string} bucketId - The bucket ID
 * @param {object} params - Query parameters
 * @param {number} params.operation_offset - Starting index for operations (default 0)
 * @param {number} params.operation_limit - Number of operations to return (default 10, max 100)
 */
export const getBucketDetail = async (bucketId, params = {}) => {
  const response = await apiClient.get(`/api/pulse/buckets/${bucketId}/`, { params });
  return response.data;
};

/**
 * Get processing timeline over time
 * GET /api/buckets/timeline/
 */
export const getProcessingTimeline = async (params = {}) => {
  const response = await apiClient.get('/api/pulse/buckets/timeline/', { params });
  return response.data;
};

/**
 * Get dependency graph for visualization
 * GET /api/buckets/dependencies/
 */
export const getDependencyGraph = async (params = {}) => {
  const response = await apiClient.get('/api/pulse/buckets/dependencies/', { params });
  return response.data;
};

/**
 * Retry a failed bucket
 * POST /api/buckets/<bucket_id>/retry/
 */
export const retryBucket = async (bucketId) => {
  const response = await apiClient.post(`/api/pulse/buckets/${bucketId}/retry/`);
  return response.data;
};

/**
 * Cancel a pending or processing bucket
 * POST /api/buckets/<bucket_id>/cancel/
 */
export const cancelBucket = async (bucketId) => {
  const response = await apiClient.post(`/api/pulse/buckets/${bucketId}/cancel/`);
  return response.data;
};

/**
 * Export bucket data
 * GET /api/buckets/<bucket_id>/export/
 */
export const exportBucketData = async (bucketId, params = {}) => {
  const response = await apiClient.get(`/api/pulse/buckets/${bucketId}/export/`, { params });
  return response.data;
};

export default {
  getBucketStatusOverview,
  getFilterSchema,
  listBuckets,
  getBucketDetail,
  getProcessingTimeline,
  getDependencyGraph,
  retryBucket,
  cancelBucket,
  exportBucketData,
};