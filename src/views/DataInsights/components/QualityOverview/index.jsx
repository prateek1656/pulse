import { Icon, Card, Tag } from '@blueprintjs/core'

function MetricCard({ title, value, subtitle, icon, trend, alert }) {
  return (
    <Card className="bg-dark-3 border border-dark-5 hover:border-dark-4 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Icon icon={icon} size={16} className="text-gray-500" />
            <span className="text-xs text-gray-400 uppercase tracking-wide">{title}</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">{value}</div>
          {subtitle && <div className="text-sm text-gray-400">{subtitle}</div>}
        </div>
        {alert && (
          <Tag intent="danger" minimal>
            <Icon icon="warning-sign" size={12} className="mr-1" />
            Alert
          </Tag>
        )}
        {trend && (
          <div className={`text-sm font-semibold ${trend > 0 ? 'text-green-blueprint' : 'text-red-blueprint'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </div>
        )}
      </div>
    </Card>
  )
}

function EntitySection({ title, data, icon }) {
  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon={icon} size={20} className="text-blue-blueprint" />
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <div className="text-xs text-gray-400 mb-1">Total</div>
          <div className="text-xl font-bold text-white">{data.total?.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">Active</div>
          <div className="text-xl font-bold text-green-blueprint">{data.active?.toLocaleString()}</div>
        </div>
        {data.completeness && (
          <>
            <div>
              <div className="text-xs text-gray-400 mb-1">Avg Completeness</div>
              <div className="text-xl font-bold text-blue-blueprint">
                {data.completeness.avg_profile_completeness?.toFixed(1) || 'N/A'}%
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-400 mb-1">With Registration</div>
              <div className="text-xl font-bold text-white">
                {data.completeness.with_registration_percent?.toFixed(1) || 'N/A'}%
              </div>
            </div>
          </>
        )}
      </div>

      {data.completeness && (
        <div className="mt-4 pt-4 border-t border-dark-5">
          <div className="text-xs text-gray-400 mb-3">Completeness Breakdown</div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {data.completeness.with_specialization_percent && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Specialization</span>
                <span className="text-sm font-semibold text-white">
                  {data.completeness.with_specialization_percent.toFixed(1)}%
                </span>
              </div>
            )}
            {data.completeness.with_contact_percent && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Contact Info</span>
                <span className="text-sm font-semibold text-white">
                  {data.completeness.with_contact_percent.toFixed(1)}%
                </span>
              </div>
            )}
            {data.completeness.with_location_percent && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Location</span>
                <span className="text-sm font-semibold text-white">
                  {data.completeness.with_location_percent.toFixed(1)}%
                </span>
              </div>
            )}
            {data.completeness.with_accreditation_percent && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Accreditation</span>
                <span className="text-sm font-semibold text-white">
                  {data.completeness.with_accreditation_percent.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {data.issues && (
        <div className="mt-4 pt-4 border-t border-dark-5">
          <div className="text-xs text-gray-400 mb-3">Data Issues</div>
          <div className="flex gap-4">
            {data.issues.without_practices > 0 && (
              <Tag intent="warning" minimal>
                <Icon icon="warning-sign" size={12} className="mr-1" />
                {data.issues.without_practices} without practices
              </Tag>
            )}
            {data.issues.invalid_phones > 0 && (
              <Tag intent="warning" minimal>
                <Icon icon="phone" size={12} className="mr-1" />
                {data.issues.invalid_phones} invalid phones
              </Tag>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function UMLSStandardization({ data }) {
  if (!data) return null

  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon="code-block" size={20} className="text-blue-blueprint" />
        <h3 className="text-lg font-semibold text-white">UMLS Standardization</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Specializations */}
        {data.specializations && (
          <div>
            <div className="text-sm font-semibold text-gray-300 mb-3">Specializations</div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Total</span>
                <span className="text-sm font-semibold text-white">{data.specializations.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">CUI Coverage</span>
                <span className="text-sm font-semibold text-blue-blueprint">
                  {data.specializations.cui_coverage_percent?.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">SNOMED Coverage</span>
                <span className="text-sm font-semibold text-blue-blueprint">
                  {data.specializations.snomed_coverage_percent?.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Medical Conditions */}
        {data.medical_conditions && (
          <div>
            <div className="text-sm font-semibold text-gray-300 mb-3">Medical Conditions</div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Total</span>
                <span className="text-sm font-semibold text-white">{data.medical_conditions.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">CUI Coverage</span>
                <span className="text-sm font-semibold text-blue-blueprint">
                  {data.medical_conditions.cui_coverage_percent?.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">ICD-10 Coverage</span>
                <span className="text-sm font-semibold text-blue-blueprint">
                  {data.medical_conditions.icd10_coverage_percent?.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Medical Procedures */}
        {data.medical_procedures && (
          <div>
            <div className="text-sm font-semibold text-gray-300 mb-3">Medical Procedures</div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Total</span>
                <span className="text-sm font-semibold text-white">{data.medical_procedures.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">CUI Coverage</span>
                <span className="text-sm font-semibold text-blue-blueprint">
                  {data.medical_procedures.cui_coverage_percent?.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">CPT Coverage</span>
                <span className="text-sm font-semibold text-blue-blueprint">
                  {data.medical_procedures.cpt_coverage_percent?.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function QualityOverview({ overviewData, duplicatesData, onNavigateToIntegrity }) {
  if (!overviewData) {
    return <div className="p-6 text-gray-400">No data available</div>
  }

  return (
    <div className="p-6 space-y-6">
      {/* Top Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Quality Score"
          value={`${overviewData.overall_quality_score.toFixed(1)}%`}
          subtitle={`Grade ${overviewData.quality_grade}`}
          icon="endorsed"
        />
        <MetricCard
          title="Total Issues"
          value={overviewData.data_integrity?.total_integrity_issues || 0}
          subtitle="Data integrity issues"
          icon="issue"
          alert={overviewData.data_integrity?.total_integrity_issues > 100}
        />
        <MetricCard
          title="Duplicate Groups"
          value={duplicatesData?.total_duplicate_groups || 0}
          subtitle={duplicatesData?.severity || 'unknown'}
          icon="duplicate"
          alert={duplicatesData?.total_duplicate_groups > 50}
        />
        <MetricCard
          title="Review Verification"
          value={`${overviewData.reviews?.verified_percent?.toFixed(1) || 0}%`}
          subtitle={`${overviewData.reviews?.verified || 0} verified`}
          icon="thumbs-up"
        />
      </div>

      {/* Entity Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EntitySection
          title="Doctors"
          icon="people"
          data={overviewData.doctors}
        />
        <EntitySection
          title="Hospitals"
          icon="office"
          data={overviewData.hospitals}
        />
      </div>

      {/* UMLS Standardization */}
      <UMLSStandardization data={overviewData.umls_standardization} />

      {/* Data Integrity Issues */}
      {overviewData.data_integrity && (
        <div
          className="bg-dark-2 rounded-lg border border-dark-5 p-6 cursor-pointer hover:border-blue-blueprint transition-colors"
          onClick={() => onNavigateToIntegrity && onNavigateToIntegrity()}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Icon icon="warning-sign" size={20} className="text-orange-blueprint" />
              <h3 className="text-lg font-semibold text-white">Data Integrity</h3>
            </div>
            <div className="flex items-center gap-2 text-sm text-blue-blueprint">
              <span>View Details</span>
              <Icon icon="arrow-right" size={14} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-gray-400 mb-1">Orphan Practices</div>
              <div className="text-xl font-bold text-orange-blueprint">
                {overviewData.data_integrity.orphan_practices}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-400 mb-1">Doctors Without Practices</div>
              <div className="text-xl font-bold text-orange-blueprint">
                {overviewData.data_integrity.doctors_without_practices}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-400 mb-1">Total Issues</div>
              <div className="text-xl font-bold text-red-blueprint">
                {overviewData.data_integrity.total_integrity_issues}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
