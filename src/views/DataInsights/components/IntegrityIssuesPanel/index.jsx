import { useState } from 'react'
import { Icon, Tag, Button, Card, HTMLSelect } from '@blueprintjs/core'
import { useIntegrityIssuesDetail } from '../../../../hooks/useInsights'

function getSeverityIntent(severity) {
  switch (severity) {
    case 'high':
      return 'danger'
    case 'medium':
      return 'warning'
    case 'low':
      return 'success'
    default:
      return 'none'
  }
}

function getIssueTypeLabel(issueType) {
  const labels = {
    orphan_practices: 'Orphan Practices',
    doctors_without_practices: 'Doctors Without Practices',
    invalid_phones: 'Invalid Phone Numbers',
    missing_cui: 'Missing UMLS CUI Codes',
    missing_critical_fields: 'Missing Critical Fields',
    format_issues: 'Format Issues',
    all: 'All Issues'
  }
  return labels[issueType] || issueType
}

function getIssueTypeIcon(issueType) {
  const icons = {
    orphan_practices: 'office',
    doctors_without_practices: 'people',
    invalid_phones: 'phone',
    missing_cui: 'code-block',
    missing_critical_fields: 'issue',
    format_issues: 'warning-sign',
  }
  return icons[issueType] || 'issue'
}

function IssueSummaryCard({ issueType, count, severity, onClick }) {
  return (
    <Card
      interactive
      onClick={onClick}
      className="bg-dark-3 border border-dark-5 hover:border-blue-blueprint transition-colors cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon icon={getIssueTypeIcon(issueType)} size={18} className="text-blue-blueprint" />
          <h4 className="text-sm font-semibold text-white">{getIssueTypeLabel(issueType)}</h4>
        </div>
        <Tag intent={getSeverityIntent(severity)} minimal>
          {severity}
        </Tag>
      </div>

      <div className="text-2xl font-bold text-white mb-3">
        {count || 0}
      </div>

      <div className="text-xs text-gray-400">
        Click to view details
      </div>
    </Card>
  )
}

function IssueDetailView({ issueType, limit = 100 }) {
  const { data, isLoading, error } = useIntegrityIssuesDetail({
    issue_type: issueType === 'all' ? undefined : issueType,
    limit,
  })

  if (isLoading) {
    return (
      <div className="p-6 text-center text-gray-400">
        <Icon icon="search" size={24} className="mb-2" />
        <p>Loading integrity issues...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-blueprint">
        <Icon icon="error" size={24} className="mb-2" />
        <p>Failed to load integrity issues</p>
        <p className="text-sm mt-2">{error.message}</p>
      </div>
    )
  }

  if (!data || !data.issues || data.issues.length === 0) {
    return (
      <div className="p-6 text-center text-gray-400">
        <Icon icon="tick-circle" size={24} className="mb-2 text-green-blueprint" />
        <p>No integrity issues found</p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header with summary */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Integrity Issues Detail</h3>
          <p className="text-sm text-gray-400 mt-1">
            Found {data.total_issues_found} issues • Generated at {new Date(data.generated_at).toLocaleString()}
          </p>
        </div>
        <Tag intent="warning" large>
          {getIssueTypeLabel(data.issue_type_requested)}
        </Tag>
      </div>

      {/* Issues by Table Summary */}
      {data.issues_by_table && (
        <Card className="bg-dark-2 border border-dark-5 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Icon icon="th" size={16} className="text-blue-blueprint" />
            <h4 className="text-sm font-semibold text-white">Issues by Table</h4>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Object.entries(data.issues_by_table).map(([tableName, tableData]) => (
              <div key={tableName} className="bg-dark-3 rounded p-3 border border-dark-5">
                <div className="text-xs text-gray-400 mb-1">{tableName}</div>
                <div className="text-xl font-bold text-white mb-2">{tableData.total_issues}</div>
                <div className="space-y-1">
                  {tableData.by_severity && (
                    <div className="flex gap-2">
                      {tableData.by_severity.high > 0 && (
                        <Tag intent="danger" minimal small>
                          H: {tableData.by_severity.high}
                        </Tag>
                      )}
                      {tableData.by_severity.medium > 0 && (
                        <Tag intent="warning" minimal small>
                          M: {tableData.by_severity.medium}
                        </Tag>
                      )}
                      {tableData.by_severity.low > 0 && (
                        <Tag intent="success" minimal small>
                          L: {tableData.by_severity.low}
                        </Tag>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Detailed Issues Table */}
      <div className="space-y-3">
        {data.issues.map((issue, idx) => (
          <Card key={idx} className="bg-dark-3 border border-dark-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Tag intent={getSeverityIntent(issue.severity)} minimal>
                  {issue.severity}
                </Tag>
                <Tag minimal>
                  {issue.table}
                </Tag>
                <Tag minimal>
                  {issue.issue_type}
                </Tag>
              </div>
              <code className="text-xs text-gray-500 font-mono">
                {issue.record_id ? (
                  typeof issue.record_id === 'string' && issue.record_id.length > 8
                    ? `${issue.record_id.substring(0, 8)}...`
                    : issue.record_id
                ) : 'N/A'}
              </code>
            </div>

            <div className="mb-3">
              <div className="text-sm font-semibold text-white mb-1">
                {issue.issue_description}
              </div>
              {issue.affected_field && (
                <div className="text-xs text-gray-400">
                  Field: <span className="text-blue-blueprint font-mono">{issue.affected_field}</span>
                </div>
              )}
            </div>

            {/* Current vs Expected */}
            {(issue.current_value !== undefined || issue.expected_value) && (
              <div className="mb-3 p-3 bg-dark-2 rounded border border-dark-5">
                <div className="grid grid-cols-2 gap-4">
                  {issue.current_value !== undefined && (
                    <div>
                      <div className="text-xs text-gray-400 mb-1">Current Value</div>
                      <code className="text-xs text-red-blueprint font-mono break-all">
                        {issue.current_value === null
                          ? 'NULL'
                          : typeof issue.current_value === 'string'
                          ? issue.current_value
                          : JSON.stringify(issue.current_value)}
                      </code>
                    </div>
                  )}
                  {issue.expected_value && (
                    <div>
                      <div className="text-xs text-gray-400 mb-1">Expected Value</div>
                      <code className="text-xs text-green-blueprint font-mono break-all">
                        {typeof issue.expected_value === 'string'
                          ? issue.expected_value
                          : JSON.stringify(issue.expected_value)}
                      </code>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Record Details */}
            {issue.record_details && (
              <div className="mb-3">
                <div className="text-xs text-gray-400 mb-2">Record Details</div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                  {Object.entries(issue.record_details).map(([key, value]) => {
                    if (key === 'doctor_id' || key === 'hospital_id' || key === 'practice_id') return null

                    // Handle nested objects like doctor or hospital
                    if (value && typeof value === 'object' && !Array.isArray(value)) {
                      return (
                        <div key={key} className="flex items-start gap-2">
                          <span className="text-gray-500 capitalize">
                            {key.replace(/_/g, ' ')}:
                          </span>
                          <span className="text-white font-medium break-all">
                            {value.name || value.id || JSON.stringify(value)}
                          </span>
                        </div>
                      )
                    }

                    return (
                      <div key={key} className="flex items-start gap-2">
                        <span className="text-gray-500 capitalize">
                          {key.replace(/_/g, ' ')}:
                        </span>
                        <span className="text-white font-medium break-all">
                          {typeof value === 'boolean'
                            ? (value ? 'Yes' : 'No')
                            : (value?.toString() || 'N/A')}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Recommended Action */}
            {issue.recommended_action && (
              <div className="flex items-start gap-2 p-2 bg-blue-blueprint/10 rounded border border-blue-blueprint/30">
                <Icon icon="lightbulb" size={14} className="text-blue-blueprint mt-0.5" />
                <div className="text-xs text-gray-300">
                  <span className="text-blue-blueprint font-semibold">Recommended Action: </span>
                  {issue.recommended_action}
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}

export default function IntegrityIssuesPanel({ overviewData }) {
  const [selectedIssueType, setSelectedIssueType] = useState(null)
  const [issueTypeFilter, setIssueTypeFilter] = useState('all')

  if (!overviewData) {
    return <div className="p-6 text-gray-400">No data available</div>
  }

  if (selectedIssueType !== null) {
    return (
      <div>
        <div className="border-b border-dark-5 bg-dark-2 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              icon="arrow-left"
              minimal
              onClick={() => setSelectedIssueType(null)}
            >
              Back
            </Button>
            <div className="border-l border-dark-5 pl-3">
              <span className="text-sm text-gray-400">Filter by type:</span>
              <HTMLSelect
                value={issueTypeFilter}
                onChange={(e) => setIssueTypeFilter(e.target.value)}
                className="ml-2"
                minimal
              >
                <option value="all">All Issues</option>
                <option value="orphan_practices">Orphan Practices</option>
                <option value="doctors_without_practices">Doctors Without Practices</option>
                <option value="invalid_phones">Invalid Phone Numbers</option>
                <option value="missing_cui">Missing UMLS CUI Codes</option>
                <option value="missing_critical_fields">Missing Critical Fields</option>
                <option value="format_issues">Format Issues</option>
              </HTMLSelect>
            </div>
          </div>
        </div>

        <IssueDetailView issueType={issueTypeFilter} />
      </div>
    )
  }

  // Summary view
  const integrityData = overviewData.data_integrity || {}

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Data Integrity Issues</h2>
          <p className="text-gray-400">
            Click on any issue type to view detailed information and recommended actions
          </p>
        </div>
        <Tag intent="warning" large>
          {integrityData.total_integrity_issues || 0} Total Issues
        </Tag>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <IssueSummaryCard
          issueType="orphan_practices"
          count={integrityData.orphan_practices || 0}
          severity={integrityData.orphan_practices > 50 ? 'high' : integrityData.orphan_practices > 10 ? 'medium' : 'low'}
          onClick={() => {
            setSelectedIssueType('orphan_practices')
            setIssueTypeFilter('orphan_practices')
          }}
        />
        <IssueSummaryCard
          issueType="doctors_without_practices"
          count={integrityData.doctors_without_practices || 0}
          severity={integrityData.doctors_without_practices > 100 ? 'high' : integrityData.doctors_without_practices > 20 ? 'medium' : 'low'}
          onClick={() => {
            setSelectedIssueType('doctors_without_practices')
            setIssueTypeFilter('doctors_without_practices')
          }}
        />
        <IssueSummaryCard
          issueType="invalid_phones"
          count={integrityData.invalid_phones || 0}
          severity={integrityData.invalid_phones > 100 ? 'high' : integrityData.invalid_phones > 20 ? 'medium' : 'low'}
          onClick={() => {
            setSelectedIssueType('invalid_phones')
            setIssueTypeFilter('invalid_phones')
          }}
        />
        <IssueSummaryCard
          issueType="missing_cui"
          count={integrityData.missing_cui || 0}
          severity={integrityData.missing_cui > 100 ? 'high' : integrityData.missing_cui > 20 ? 'medium' : 'low'}
          onClick={() => {
            setSelectedIssueType('missing_cui')
            setIssueTypeFilter('missing_cui')
          }}
        />
        <IssueSummaryCard
          issueType="missing_critical_fields"
          count={integrityData.missing_critical_fields || 0}
          severity={integrityData.missing_critical_fields > 100 ? 'high' : integrityData.missing_critical_fields > 20 ? 'medium' : 'low'}
          onClick={() => {
            setSelectedIssueType('missing_critical_fields')
            setIssueTypeFilter('missing_critical_fields')
          }}
        />
        <IssueSummaryCard
          issueType="format_issues"
          count={integrityData.format_issues || 0}
          severity={integrityData.format_issues > 100 ? 'high' : integrityData.format_issues > 20 ? 'medium' : 'low'}
          onClick={() => {
            setSelectedIssueType('format_issues')
            setIssueTypeFilter('format_issues')
          }}
        />
      </div>

      {/* Quick Actions */}
      <Card className="bg-dark-2 border border-dark-5">
        <div className="flex items-center gap-2 mb-3">
          <Icon icon="info-sign" size={16} className="text-blue-blueprint" />
          <h4 className="text-sm font-semibold text-white">About Data Integrity Issues</h4>
        </div>
        <div className="text-sm text-gray-400 space-y-2">
          <p>
            Data integrity issues represent problems in the database that may affect data quality and reliability.
            Each issue includes specific record IDs, detailed descriptions, and recommended actions for resolution.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3 text-xs">
            <div>
              <span className="text-white font-semibold">Orphan Practices:</span> Practice records missing doctor or hospital references
            </div>
            <div>
              <span className="text-white font-semibold">Doctors Without Practices:</span> Active doctors with no practice locations
            </div>
            <div>
              <span className="text-white font-semibold">Invalid Phones:</span> Placeholder or repeated-digit phone numbers
            </div>
            <div>
              <span className="text-white font-semibold">Missing CUI:</span> Medical entities lacking UMLS standardization codes
            </div>
            <div>
              <span className="text-white font-semibold">Missing Critical Fields:</span> Records missing essential information
            </div>
            <div>
              <span className="text-white font-semibold">Format Issues:</span> Invalid email formats, negative values, etc.
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
