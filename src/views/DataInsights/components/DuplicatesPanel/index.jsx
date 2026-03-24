import { useState } from 'react'
import { Icon, Tag, Button, Card, HTMLSelect, HTMLTable } from '@blueprintjs/core'
import { useDuplicateDetail } from '../../../../hooks/useInsights'

function getSeverityIntent(severity) {
  switch (severity) {
    case 'critical':
      return 'danger'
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

function getSeverityLabel(count) {
  if (count === 0) return { severity: 'none', label: 'None' }
  if (count < 10) return { severity: 'low', label: 'Low' }
  if (count < 50) return { severity: 'medium', label: 'Medium' }
  if (count < 200) return { severity: 'high', label: 'High' }
  return { severity: 'critical', label: 'Critical' }
}

function DuplicateSummaryCard({ title, data, icon, onClick }) {
  const { severity, label } = getSeverityLabel(data.total_duplicate_groups || 0)

  return (
    <Card
      interactive
      onClick={onClick}
      className="bg-dark-3 border border-dark-5 hover:border-blue-blueprint transition-colors cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon icon={icon} size={18} className="text-blue-blueprint" />
          <h4 className="text-sm font-semibold text-white">{title}</h4>
        </div>
        <Tag intent={getSeverityIntent(severity)} minimal>
          {label}
        </Tag>
      </div>

      <div className="text-2xl font-bold text-white mb-3">
        {data.total_duplicate_groups || 0}
      </div>

      <div className="space-y-1 text-xs">
        {data.registration_duplicates !== undefined && (
          <div className="flex items-center justify-between text-gray-400">
            <span>Registration</span>
            <span className="font-semibold">{data.registration_duplicates}</span>
          </div>
        )}
        {data.email_duplicates !== undefined && (
          <div className="flex items-center justify-between text-gray-400">
            <span>Email</span>
            <span className="font-semibold">{data.email_duplicates}</span>
          </div>
        )}
        {data.phone_duplicates !== undefined && (
          <div className="flex items-center justify-between text-gray-400">
            <span>Phone</span>
            <span className="font-semibold">{data.phone_duplicates}</span>
          </div>
        )}
        {data.name_duplicates !== undefined && (
          <div className="flex items-center justify-between text-gray-400">
            <span>Name</span>
            <span className="font-semibold">{data.name_duplicates}</span>
          </div>
        )}
        {data.name_city_duplicates !== undefined && (
          <div className="flex items-center justify-between text-gray-400">
            <span>Name + City</span>
            <span className="font-semibold">{data.name_city_duplicates}</span>
          </div>
        )}
        {data.cui_duplicates !== undefined && (
          <div className="flex items-center justify-between text-gray-400">
            <span>CUI Duplicates</span>
            <span className="font-semibold">{data.cui_duplicates}</span>
          </div>
        )}
        {data.snomed_conflicts !== undefined && data.snomed_conflicts > 0 && (
          <div className="flex items-center justify-between text-gray-400">
            <span>SNOMED Conflicts</span>
            <span className="font-semibold">{data.snomed_conflicts}</span>
          </div>
        )}
        {data.icd10_conflicts !== undefined && data.icd10_conflicts > 0 && (
          <div className="flex items-center justify-between text-gray-400">
            <span>ICD-10 Conflicts</span>
            <span className="font-semibold">{data.icd10_conflicts}</span>
          </div>
        )}
        {data.cpt_conflicts !== undefined && data.cpt_conflicts > 0 && (
          <div className="flex items-center justify-between text-gray-400">
            <span>CPT Conflicts</span>
            <span className="font-semibold">{data.cpt_conflicts}</span>
          </div>
        )}
      </div>

      {data.estimated_duplicate_records && (
        <div className="mt-3 pt-3 border-t border-dark-5 text-xs text-gray-400">
          Est. {data.estimated_duplicate_records} duplicate records
        </div>
      )}
    </Card>
  )
}

function DuplicateDetailView({ entity, duplicateType }) {
  const { data, isLoading, error } = useDuplicateDetail({
    entity,
    duplicate_type: duplicateType,
    limit: 50,
  })

  if (isLoading) {
    return (
      <div className="p-6 text-center text-gray-400">
        <Icon icon="search" size={24} className="mb-2" />
        <p>Loading duplicate details...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-blueprint">
        <Icon icon="error" size={24} className="mb-2" />
        <p>Failed to load duplicate details</p>
      </div>
    )
  }

  if (!data || !data.groups || data.groups.length === 0) {
    return (
      <div className="p-6 text-center text-gray-400">
        <Icon icon="tick-circle" size={24} className="mb-2 text-green-blueprint" />
        <p>No duplicates found</p>
      </div>
    )
  }

  // Check if this is a medical terminology entity
  const isMedicalTerminology = ['specialization', 'medical_condition', 'medical_procedure'].includes(entity)

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Duplicate Groups</h3>
          <p className="text-sm text-gray-400 mt-1">
            Found {data.total_groups} duplicate groups for {entity}
          </p>
        </div>
        <Tag intent="warning" large>
          {duplicateType}
        </Tag>
      </div>

      {data.groups.map((group, groupIdx) => (
        <Card key={groupIdx} className="bg-dark-3 border border-dark-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Tag intent="warning" minimal>
                {group.type}
              </Tag>
              <span className="text-sm text-gray-400">
                {group.identifier}
              </span>
            </div>
            <Tag intent="danger">{group.count} duplicates</Tag>
          </div>

          <div className="overflow-x-auto">
            <HTMLTable striped className="w-full" bordered={false}>
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase">
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Status</th>
                  {!isMedicalTerminology && <th className="pb-2">Created</th>}
                  {isMedicalTerminology && <th className="pb-2">Confidence</th>}
                  {!isMedicalTerminology && <th className="pb-2">Completeness</th>}
                  {isMedicalTerminology && <th className="pb-2">Semantic Type</th>}
                  <th className="pb-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {group.records.map((record, recordIdx) => (
                  <tr key={recordIdx} className="text-sm">
                    <td className="py-2 text-white font-medium">
                      {record.preferred_name || record.name}
                    </td>
                    <td className="py-2">
                      <Tag
                        minimal
                        intent={record.is_active ? 'success' : 'none'}
                      >
                        {record.is_active ? 'Active' : 'Inactive'}
                      </Tag>
                    </td>
                    {!isMedicalTerminology && (
                      <td className="py-2 text-gray-400">
                        {record.created_at ? new Date(record.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                    )}
                    {isMedicalTerminology && (
                      <td className="py-2">
                        <span className="text-orange-blueprint font-semibold">
                          {record.confidence_score ? (record.confidence_score * 100).toFixed(0) + '%' : 'N/A'}
                        </span>
                      </td>
                    )}
                    {!isMedicalTerminology && (
                      <td className="py-2">
                        <span className="text-blue-blueprint font-semibold">
                          {record.completeness?.toFixed(1)}%
                        </span>
                      </td>
                    )}
                    {isMedicalTerminology && (
                      <td className="py-2 text-gray-400 text-xs max-w-xs truncate">
                        {(() => {
                          if (!record.semantic_type) return 'N/A'
                          try {
                            if (typeof record.semantic_type === 'string') {
                              // Handle Python dict format by replacing single quotes with double quotes
                              const jsonStr = record.semantic_type.replace(/'/g, '"')
                              const parsed = JSON.parse(jsonStr)
                              return parsed.name || 'N/A'
                            }
                            return record.semantic_type.name || 'N/A'
                          } catch (e) {
                            // If parsing fails, try to extract name with regex
                            const match = record.semantic_type.match(/'name':\s*'([^']+)'/)
                            return match ? match[1] : 'N/A'
                          }
                        })()}
                      </td>
                    )}
                    <td className="py-2">
                      <Button small minimal icon="eye-open" intent="primary">
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </HTMLTable>
          </div>
        </Card>
      ))}
    </div>
  )
}

export default function DuplicatesPanel({ duplicatesData }) {
  const [selectedEntity, setSelectedEntity] = useState(null)
  const [selectedType, setSelectedType] = useState('all')

  if (!duplicatesData) {
    return <div className="p-6 text-gray-400">No duplicate data available</div>
  }

  if (selectedEntity) {
    return (
      <div>
        <div className="border-b border-dark-5 bg-dark-2 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              icon="arrow-left"
              minimal
              onClick={() => setSelectedEntity(null)}
            >
              Back
            </Button>
            <div className="border-l border-dark-5 pl-3">
              <span className="text-sm text-gray-400">Filter by type:</span>
              <HTMLSelect
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="ml-2"
                minimal
              >
                <option value="all">All Types</option>
                {selectedEntity === 'doctor' && (
                  <>
                    <option value="registration">Registration</option>
                    <option value="email">Email</option>
                    <option value="name">Name</option>
                  </>
                )}
                {selectedEntity === 'hospital' && (
                  <>
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                    <option value="name_city">Name + City</option>
                  </>
                )}
                {selectedEntity === 'specialization' && (
                  <>
                    <option value="cui">CUI Duplicates</option>
                    <option value="name">Name Duplicates</option>
                  </>
                )}
                {selectedEntity === 'medical_condition' && (
                  <>
                    <option value="cui">CUI Duplicates</option>
                    <option value="name">Name Duplicates</option>
                  </>
                )}
                {selectedEntity === 'medical_procedure' && (
                  <>
                    <option value="cui">CUI Duplicates</option>
                    <option value="name">Name Duplicates</option>
                  </>
                )}
              </HTMLSelect>
            </div>
          </div>
        </div>

        <DuplicateDetailView entity={selectedEntity} duplicateType={selectedType} />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Summary Header */}
      <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Icon icon="duplicate" size={20} className="text-orange-blueprint" />
              <h3 className="text-lg font-semibold text-white">Duplicate Detection Summary</h3>
            </div>
            <p className="text-sm text-gray-400">
              Total duplicate groups: <span className="font-semibold text-white">{duplicatesData.total_duplicate_groups}</span>
            </p>
          </div>
          <Tag intent={getSeverityIntent(duplicatesData.severity)} large>
            {duplicatesData.severity?.toUpperCase()}
          </Tag>
        </div>
      </div>

      {/* Entity Duplicate Cards */}
      <div>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
          Core Entities
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {duplicatesData.doctors && (
            <DuplicateSummaryCard
              title="Doctor Duplicates"
              data={duplicatesData.doctors}
              icon="people"
              onClick={() => setSelectedEntity('doctor')}
            />
          )}

          {duplicatesData.hospitals && (
            <DuplicateSummaryCard
              title="Hospital Duplicates"
              data={duplicatesData.hospitals}
              icon="office"
              onClick={() => setSelectedEntity('hospital')}
            />
          )}

          {duplicatesData.practices && (
            <DuplicateSummaryCard
              title="Practice Duplicates"
              data={duplicatesData.practices}
              icon="briefcase"
              onClick={() => setSelectedEntity('practice')}
            />
          )}
        </div>
      </div>

      {/* Medical Terminology Duplicates */}
      {(duplicatesData.specializations || duplicatesData.medical_conditions || duplicatesData.medical_procedures) && (
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Medical Terminology
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {duplicatesData.specializations && (
              <DuplicateSummaryCard
                title="Specialization Duplicates"
                data={duplicatesData.specializations}
                icon="diagnosis"
                onClick={() => setSelectedEntity('specialization')}
              />
            )}

            {duplicatesData.medical_conditions && (
              <DuplicateSummaryCard
                title="Medical Condition Duplicates"
                data={duplicatesData.medical_conditions}
                icon="prescription"
                onClick={() => setSelectedEntity('medical_condition')}
              />
            )}

            {duplicatesData.medical_procedures && (
              <DuplicateSummaryCard
                title="Medical Procedure Duplicates"
                data={duplicatesData.medical_procedures}
                icon="cut"
                onClick={() => setSelectedEntity('medical_procedure')}
              />
            )}
          </div>
        </div>
      )}

      {/* Lookup Tables */}
      {duplicatesData.lookup_tables && (
        <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Icon icon="database" size={18} className="text-blue-blueprint" />
            <h3 className="text-lg font-semibold text-white">Lookup Table Duplicates</h3>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {duplicatesData.lookup_tables.languages && (
              <div>
                <div className="text-xs text-gray-400 mb-1">Languages</div>
                <div className="text-lg font-bold text-white">
                  {duplicatesData.lookup_tables.languages.name_duplicates || 0}
                </div>
              </div>
            )}
            {duplicatesData.lookup_tables.insurance_providers && (
              <div>
                <div className="text-xs text-gray-400 mb-1">Insurance Providers</div>
                <div className="text-lg font-bold text-white">
                  {duplicatesData.lookup_tables.insurance_providers.name_duplicates || 0}
                </div>
              </div>
            )}
            {duplicatesData.lookup_tables.medical_schools && (
              <div>
                <div className="text-xs text-gray-400 mb-1">Medical Schools</div>
                <div className="text-lg font-bold text-white">
                  {duplicatesData.lookup_tables.medical_schools.name_duplicates || 0}
                </div>
              </div>
            )}
            {duplicatesData.lookup_tables.professional_associations && (
              <div>
                <div className="text-xs text-gray-400 mb-1">Professional Assoc.</div>
                <div className="text-lg font-bold text-white">
                  {duplicatesData.lookup_tables.professional_associations.name_duplicates || 0}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
