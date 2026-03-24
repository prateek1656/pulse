import apiClient from './client'

/**
 * Data Quality Overview API
 * Get comprehensive overview of data quality across all entities
 */
export const getDataQualityOverview = async () => {
  const response = await apiClient.get('/api/pulse/data-quality/overview/')
  return response.data
}

/**
 * Entity Completeness Detail API
 * Analyze completeness for specific entities with detailed field-level insights
 * @param {Object} params - Query parameters
 * @param {string} params.entity - 'doctor' or 'hospital' (required)
 * @param {number} params.min_completeness - Minimum completeness score (0-100)
 * @param {number} params.max_completeness - Maximum completeness score (0-100)
 * @param {number} params.limit - Number of records to return
 */
export const getEntityCompleteness = async (params) => {
  const response = await apiClient.get('/api/pulse/data-quality/completeness/', { params })
  return response.data
}

/**
 * Duplicate Detection Summary API
 * Get comprehensive summary of duplicate records across all entities
 */
export const getDuplicateSummary = async () => {
  const response = await apiClient.get('/api/pulse/data-quality/duplicates/summary/')
  return response.data
}

/**
 * Duplicate Detail API
 * Get detailed duplicate groups for manual review and merging
 * @param {Object} params - Query parameters
 * @param {string} params.entity - 'doctor', 'hospital', or 'practice' (required)
 * @param {string} params.duplicate_type - Type of duplicate to filter
 * @param {number} params.limit - Number of groups to return
 */
export const getDuplicateDetail = async (params) => {
  const response = await apiClient.get('/api/pulse/data-quality/duplicates/detail/', { params })
  return response.data
}

/**
 * Data Integrity Issues Detail API
 * Get detailed integrity issues with specific record IDs and recommended actions
 * @param {Object} params - Query parameters
 * @param {string} params.issue_type - 'orphan_practices', 'doctors_without_practices', 'invalid_phones', 'missing_cui', 'missing_critical_fields', 'format_issues', or 'all' (default)
 * @param {number} params.limit - Maximum records to return (default: 100, max: 500)
 */
export const getIntegrityIssuesDetail = async (params = {}) => {
  const response = await apiClient.get('/api/pulse/data-quality/integrity-issues/', { params })
  return response.data
}

/**
 * Data Insights Dashboard API
 * Get comprehensive analytics and insights from healthcare data
 */
export const getDataInsights = async () => {
  const response = await apiClient.get('/api/pulse/data-quality/insights/')
  return response.data
}

/**
 * Data Quality Trends API
 * Track data quality metrics over time
 * @param {Object} params - Query parameters
 * @param {number} params.days - Number of days to analyze (default: 30, max: 90)
 */
export const getDataQualityTrends = async (params = {}) => {
  const response = await apiClient.get('/api/pulse/data-quality/trends/', { params })
  return response.data
}
