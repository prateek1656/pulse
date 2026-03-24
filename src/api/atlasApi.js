/**
 * ATLAS API Client
 *
 * Comprehensive API client for Pulse Admin API
 * Provides access to all endpoints: models, data, search, rollback, health
 */

import apiClient from './client';

const ATLAS_BASE = '/api/pulse/admin';

const atlasApi = {
  // ============================================================================
  // MODEL DISCOVERY
  // ============================================================================

  /**
   * Get all available healthcare models
   */
  async getModels() {
    const response = await apiClient.get(`${ATLAS_BASE}/models/list/`);
    return response.data;
  },

  /**
   * Get schema for a specific model
   */
  async getModelSchema(modelName) {
    const response = await apiClient.get(`${ATLAS_BASE}/models/${modelName}/schema/`);
    return response.data;
  },

  // ============================================================================
  // DATA EXPLORATION
  // ============================================================================

  /**
   * List records for a model with filters and pagination
   */
  async getRecords(modelName, params = {}) {
    const response = await apiClient.get(`${ATLAS_BASE}/data/${modelName}/`, {
      params: {
        page: params.page || 1,
        page_size: params.pageSize || 50,
        search: params.search,
        filters: params.filters ? JSON.stringify(params.filters) : undefined,
        sort: params.sort,
        include_history: params.includeHistory || true,
      }
    });
    return response.data;
  },

  /**
   * Get detailed record with history and audit info
   */
  async getRecord(modelName, recordId) {
    const response = await apiClient.get(`${ATLAS_BASE}/data/${modelName}/${recordId}/`);
    return response.data;
  },

  /**
   * Get complete history timeline for a record
   */
  async getRecordHistory(modelName, recordId) {
    const response = await apiClient.get(`${ATLAS_BASE}/data/${modelName}/${recordId}/history/`);
    return response.data;
  },

  /**
   * Get audit log for a specific record
   */
  async getRecordAudit(modelName, recordId) {
    const response = await apiClient.get(`${ATLAS_BASE}/data/${modelName}/${recordId}/audit/`);
    return response.data;
  },

  /**
   * Get diff between two versions
   */
  async getRecordDiff(modelName, recordId, fromVersion, toVersion) {
    const response = await apiClient.get(`${ATLAS_BASE}/data/${modelName}/${recordId}/diff/`, {
      params: { from: fromVersion, to: toVersion }
    });
    return response.data;
  },

  // ============================================================================
  // INTELLIGENT SEARCH
  // ============================================================================

  /**
   * Global search across all models
   */
  async searchGlobal(query, options = {}) {
    const response = await apiClient.post(`${ATLAS_BASE}/search/global/`, {
      query,
      models: options.models,
      filters: options.filters,
      search_fields: options.searchFields,
      include_history: options.includeHistory || true,
      page_size: options.pageSize || 20,
    });
    return response.data;
  },

  /**
   * Search specific model
   */
  async searchModel(modelName, query, options = {}) {
    const response = await apiClient.post(`${ATLAS_BASE}/search/${modelName}/`, {
      query,
      filters: options.filters,
      page_size: options.pageSize || 20,
    });
    return response.data;
  },

  /**
   * Search audit logs
   */
  async searchAudit(criteria = {}) {
    const response = await apiClient.post(`${ATLAS_BASE}/search/audit/`, {
      models: criteria.models,
      scripts: criteria.scripts,
      operations: criteria.operations,
      date_from: criteria.dateFrom,
      date_to: criteria.dateTo,
      action: criteria.action,
      field_changed: criteria.fieldChanged,
    });
    return response.data;
  },

  // ============================================================================
  // ROLLBACK OPERATIONS
  // ============================================================================

  /**
   * Preview rollback changes
   */
  async previewRollback(modelName, recordId, toVersion) {
    const response = await apiClient.get(
      `${ATLAS_BASE}/rollback/${modelName}/${recordId}/preview/`,
      { params: { to_version: toVersion } }
    );
    return response.data;
  },

  /**
   * Execute rollback
   */
  async executeRollback(modelName, recordId, toVersion, reason) {
    const response = await apiClient.post(
      `${ATLAS_BASE}/rollback/${modelName}/${recordId}/execute/`,
      {
        to_version: toVersion,
        reason,
        confirmed: true,
      }
    );
    return response.data;
  },

  /**
   * Preview bulk rollback
   */
  async previewBulkRollback(modelName, criteria, reason) {
    const response = await apiClient.post(`${ATLAS_BASE}/rollback/bulk/`, {
      model: modelName,
      criteria: {
        script: criteria.script,
        date_from: criteria.dateFrom,
        date_to: criteria.dateTo,
      },
      rollback_strategy: criteria.strategy || 'to_previous_version',
      reason,
      dry_run: true,
    });
    return response.data;
  },

  /**
   * Execute bulk rollback
   */
  async executeBulkRollback(modelName, criteria, reason) {
    const response = await apiClient.post(`${ATLAS_BASE}/rollback/bulk/`, {
      model: modelName,
      criteria: {
        script: criteria.script,
        date_from: criteria.dateFrom,
        date_to: criteria.dateTo,
      },
      rollback_strategy: criteria.strategy || 'to_previous_version',
      reason,
      dry_run: false,
    });
    return response.data;
  },

  // ============================================================================
  // DATA HEALTH & ANALYTICS
  // ============================================================================

  /**
   * Get overall health dashboard
   */
  async getHealthOverview() {
    const response = await apiClient.get(`${ATLAS_BASE}/health/overview/`);
    return response.data;
  },

  /**
   * Get completeness metrics
   */
  async getCompleteness(modelName = null) {
    const url = modelName
      ? `${ATLAS_BASE}/health/${modelName}/completeness/`
      : `${ATLAS_BASE}/health/completeness/`;
    const response = await apiClient.get(url);
    return response.data;
  },

  /**
   * Get anomalies
   */
  async getAnomalies() {
    const response = await apiClient.get(`${ATLAS_BASE}/health/anomalies/`);
    return response.data;
  },

  /**
   * Get script analytics
   */
  async getScriptAnalytics(days = 7) {
    const response = await apiClient.get(`${ATLAS_BASE}/health/scripts/`, {
      params: { days }
    });
    return response.data;
  },
};

export default atlasApi;
