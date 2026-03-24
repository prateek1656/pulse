import { useState } from 'react'
import { Icon, HTMLSelect, Card, Tag, HTMLTable, Spinner, Button } from '@blueprintjs/core'
import { useEntityCompleteness } from '../../../../hooks/useInsights'

function CompletenessFilters({ entity, setEntity, minCompleteness, setMinCompleteness, maxCompleteness, setMaxCompleteness }) {
  return (
    <div className="bg-dark-2 border-b border-dark-5 px-6 py-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Entity:</span>
          <HTMLSelect
            value={entity}
            onChange={(e) => setEntity(e.target.value)}
            minimal
          >
            <option value="doctor">Doctors</option>
            <option value="hospital">Hospitals</option>
          </HTMLSelect>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Min Completeness:</span>
          <HTMLSelect
            value={minCompleteness}
            onChange={(e) => setMinCompleteness(Number(e.target.value))}
            minimal
          >
            <option value="0">0%</option>
            <option value="20">20%</option>
            <option value="40">40%</option>
            <option value="60">60%</option>
            <option value="80">80%</option>
          </HTMLSelect>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Max Completeness:</span>
          <HTMLSelect
            value={maxCompleteness}
            onChange={(e) => setMaxCompleteness(Number(e.target.value))}
            minimal
          >
            <option value="20">20%</option>
            <option value="40">40%</option>
            <option value="60">60%</option>
            <option value="80">80%</option>
            <option value="100">100%</option>
          </HTMLSelect>
        </div>
      </div>
    </div>
  )
}

function getCompletenessIntent(score) {
  if (score >= 80) return 'success'
  if (score >= 60) return 'primary'
  if (score >= 40) return 'warning'
  return 'danger'
}

export default function CompletenessPanel() {
  const [entity, setEntity] = useState('doctor')
  const [minCompleteness, setMinCompleteness] = useState(0)
  const [maxCompleteness, setMaxCompleteness] = useState(50)

  const { data, isLoading, error } = useEntityCompleteness({
    entity,
    min_completeness: minCompleteness,
    max_completeness: maxCompleteness,
    limit: 100,
  })

  return (
    <div className="h-full flex flex-col">
      <CompletenessFilters
        entity={entity}
        setEntity={setEntity}
        minCompleteness={minCompleteness}
        setMinCompleteness={setMinCompleteness}
        maxCompleteness={maxCompleteness}
        setMaxCompleteness={setMaxCompleteness}
      />

      <div className="flex-1 overflow-auto p-6">
        {/* Summary Stats */}
        {data && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-dark-3 border border-dark-5">
              <div className="text-xs text-gray-400 mb-1">Total Analyzed</div>
              <div className="text-2xl font-bold text-white">{data.total_analyzed}</div>
            </Card>
            <Card className="bg-dark-3 border border-dark-5">
              <div className="text-xs text-gray-400 mb-1">Avg Completeness</div>
              <div className="text-2xl font-bold text-blue-blueprint">
                {data.avg_completeness?.toFixed(1)}%
              </div>
            </Card>
            <Card className="bg-dark-3 border border-dark-5">
              <div className="text-xs text-gray-400 mb-1">Avg Missing Fields</div>
              <div className="text-2xl font-bold text-orange-blueprint">
                {data.avg_missing_fields?.toFixed(1)}
              </div>
            </Card>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Spinner size={50} />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <Icon icon="error" size={48} className="text-red-blueprint mb-4" />
            <p className="text-gray-400">Failed to load completeness data</p>
            <p className="text-sm text-gray-500 mt-2">{error.message}</p>
          </div>
        )}

        {/* Results Table */}
        {data && data.doctors && data.doctors.length > 0 && (
          <div className="bg-dark-2 rounded-lg border border-dark-5 overflow-hidden">
            <div className="px-6 py-4 border-b border-dark-5">
              <h3 className="text-lg font-semibold text-white">
                Incomplete {entity === 'doctor' ? 'Doctor' : 'Hospital'} Profiles
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                Profiles with completeness between {minCompleteness}% and {maxCompleteness}%
              </p>
            </div>

            <div className="overflow-x-auto">
              <HTMLTable striped className="w-full" bordered={false}>
                <thead>
                  <tr className="text-left text-xs text-gray-400 uppercase bg-dark-3">
                    <th className="p-4">Name</th>
                    <th className="p-4">Completeness</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Missing Fields</th>
                    <th className="p-4">Reviews</th>
                    <th className="p-4">Sources</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.doctors.map((item, idx) => (
                    <tr key={idx} className="text-sm hover:bg-dark-3">
                      <td className="p-4">
                        <div className="text-white font-medium">{item.name}</div>
                        {item.doctor_id && (
                          <div className="text-xs text-gray-500 mt-1 font-mono">
                            {item.doctor_id.substring(0, 8)}...
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Tag intent={getCompletenessIntent(item.completeness_score)}>
                            {item.completeness_score?.toFixed(1)}%
                          </Tag>
                        </div>
                      </td>
                      <td className="p-4">
                        <Tag minimal intent={item.is_active ? 'success' : 'none'}>
                          {item.is_active ? 'Active' : 'Inactive'}
                        </Tag>
                      </td>
                      <td className="p-4">
                        <div className="text-orange-blueprint font-semibold">
                          {item.missing_count} fields
                        </div>
                        {item.missing_critical_fields && item.missing_critical_fields.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {item.missing_critical_fields.slice(0, 3).map((field, fieldIdx) => (
                              <Tag key={fieldIdx} minimal small className="mr-1">
                                {field.replace(/_/g, ' ')}
                              </Tag>
                            ))}
                            {item.missing_critical_fields.length > 3 && (
                              <Tag minimal small>
                                +{item.missing_critical_fields.length - 3} more
                              </Tag>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <Icon
                            icon="star"
                            size={12}
                            className={item.has_reviews ? 'text-orange-blueprint' : 'text-gray-600'}
                          />
                          <span className="text-gray-400">{item.review_count || 0}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {item.data_sources?.map((source, sourceIdx) => (
                            <Tag key={sourceIdx} minimal small className="capitalize">
                              {source}
                            </Tag>
                          ))}
                        </div>
                      </td>
                      <td className="p-4">
                        <Button small minimal icon="eye-open" intent="primary">
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </HTMLTable>
            </div>
          </div>
        )}

        {/* Empty State */}
        {data && (!data.doctors || data.doctors.length === 0) && !isLoading && (
          <div className="text-center py-12">
            <Icon icon="tick-circle" size={48} className="text-green-blueprint mb-4" />
            <p className="text-gray-400">No profiles found in this completeness range</p>
            <p className="text-sm text-gray-500 mt-2">
              Try adjusting the completeness filters
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
