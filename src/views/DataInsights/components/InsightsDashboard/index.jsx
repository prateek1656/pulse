import { Icon, Card, Tag, HTMLTable } from '@blueprintjs/core'

function GrowthMetrics({ data }) {
  if (!data) return null

  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon="trending-up" size={20} className="text-green-blueprint" />
        <h3 className="text-lg font-semibold text-white">Growth Trends</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Doctors Growth */}
        {data.doctors && (
          <div>
            <div className="text-sm font-semibold text-gray-300 mb-3">Doctors</div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Last 30 Days</span>
                <span className="text-lg font-bold text-green-blueprint">+{data.doctors.last_30_days}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Last 7 Days</span>
                <span className="text-lg font-bold text-white">+{data.doctors.last_7_days}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Daily Average</span>
                <span className="text-sm font-semibold text-blue-blueprint">
                  {data.doctors.daily_avg_30d?.toFixed(1)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Weekly Growth Rate</span>
                <span className="text-sm font-semibold text-green-blueprint">
                  {data.doctors.weekly_growth_rate?.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Hospitals Growth */}
        {data.hospitals && (
          <div>
            <div className="text-sm font-semibold text-gray-300 mb-3">Hospitals</div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Last 30 Days</span>
                <span className="text-lg font-bold text-green-blueprint">+{data.hospitals.last_30_days}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Last 7 Days</span>
                <span className="text-lg font-bold text-white">+{data.hospitals.last_7_days}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Daily Average</span>
                <span className="text-sm font-semibold text-blue-blueprint">
                  {data.hospitals.daily_avg_30d?.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Weekly Growth Rate</span>
                <span className="text-sm font-semibold text-green-blueprint">
                  {data.hospitals.weekly_growth_rate?.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function GeographicDistribution({ data }) {
  if (!data || data.length === 0) return null

  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon="map-marker" size={20} className="text-blue-blueprint" />
        <h3 className="text-lg font-semibold text-white">Geographic Distribution</h3>
        <span className="text-xs text-gray-500 ml-2">Top Locations</span>
      </div>

      <div className="overflow-x-auto">
        <HTMLTable striped className="w-full" bordered={false}>
          <thead>
            <tr className="text-left text-xs text-gray-400 uppercase">
              <th className="pb-3">City</th>
              <th className="pb-3">State</th>
              <th className="pb-3 text-right">Hospitals</th>
              <th className="pb-3 text-right">Doctors</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 10).map((location, idx) => (
              <tr key={idx} className="text-sm">
                <td className="py-2 text-white font-semibold">{location.city}</td>
                <td className="py-2 text-gray-400">{location.state}</td>
                <td className="py-2 text-right text-blue-blueprint">{location.hospitals}</td>
                <td className="py-2 text-right text-green-blueprint">{location.doctors}</td>
              </tr>
            ))}
          </tbody>
        </HTMLTable>
      </div>
    </div>
  )
}

function SpecializationInsights({ data }) {
  if (!data || data.length === 0) return null

  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon="diagnosis" size={20} className="text-blue-blueprint" />
        <h3 className="text-lg font-semibold text-white">Specialization Insights</h3>
        <span className="text-xs text-gray-500 ml-2">Top Specializations</span>
      </div>

      <div className="overflow-x-auto">
        <HTMLTable striped className="w-full" bordered={false}>
          <thead>
            <tr className="text-left text-xs text-gray-400 uppercase">
              <th className="pb-3">Specialization</th>
              <th className="pb-3">CUI</th>
              <th className="pb-3 text-right">Doctors</th>
              <th className="pb-3 text-right">Hospitals</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 10).map((spec, idx) => (
              <tr key={idx} className="text-sm">
                <td className="py-2 text-white font-semibold">{spec.specialization}</td>
                <td className="py-2">
                  <Tag minimal className="font-mono text-xs">
                    {spec.cui}
                  </Tag>
                </td>
                <td className="py-2 text-right text-green-blueprint">{spec.doctor_count}</td>
                <td className="py-2 text-right text-blue-blueprint">{spec.hospital_count}</td>
              </tr>
            ))}
          </tbody>
        </HTMLTable>
      </div>
    </div>
  )
}

function DataSourceEffectiveness({ data }) {
  if (!data) return null

  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon="data-connection" size={20} className="text-blue-blueprint" />
        <h3 className="text-lg font-semibold text-white">Data Source Effectiveness</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Doctor Sources */}
        {data.doctor_sources && data.doctor_sources.length > 0 && (
          <div>
            <div className="text-sm font-semibold text-gray-300 mb-3">Doctor Sources</div>
            <div className="space-y-3">
              {data.doctor_sources.map((source, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-dark-3 rounded">
                  <div>
                    <div className="text-sm font-semibold text-white capitalize">{source.source}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      Avg Completeness: {source.avg_completeness?.toFixed(1)}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-blueprint">{source.doctor_count}</div>
                    <div className="text-xs text-gray-400">doctors</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hospital Sources */}
        {data.hospital_sources && data.hospital_sources.length > 0 && (
          <div>
            <div className="text-sm font-semibold text-gray-300 mb-3">Hospital Sources</div>
            <div className="space-y-3">
              {data.hospital_sources.map((source, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-dark-3 rounded">
                  <div className="text-sm font-semibold text-white capitalize">{source.source}</div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-blueprint">{source.hospital_count}</div>
                    <div className="text-xs text-gray-400">hospitals</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ReviewAnalytics({ data }) {
  if (!data) return null

  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon="star" size={20} className="text-orange-blueprint" />
        <h3 className="text-lg font-semibold text-white">Review Analytics</h3>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div>
          <div className="text-xs text-gray-400 mb-1">Total Reviews</div>
          <div className="text-xl font-bold text-white">{data.total_reviews?.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">Avg Overall Rating</div>
          <div className="text-xl font-bold text-orange-blueprint">{data.avg_overall_rating?.toFixed(2)}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">Verification Rate</div>
          <div className="text-xl font-bold text-green-blueprint">{data.verification_rate?.toFixed(1)}%</div>
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">With Text</div>
          <div className="text-xl font-bold text-blue-blueprint">{data.with_text_count?.toLocaleString()}</div>
        </div>
      </div>

      {data.rating_distribution && data.rating_distribution.length > 0 && (
        <div>
          <div className="text-sm font-semibold text-gray-300 mb-3">Rating Distribution</div>
          <div className="space-y-2">
            {data.rating_distribution.map((rating, idx) => {
              const percentage = (rating.count / data.total_reviews) * 100
              return (
                <div key={idx} className="flex items-center gap-3">
                  <span className="text-sm text-gray-400 w-12">{rating.overall_rating} stars</span>
                  <div className="flex-1 bg-dark-3 rounded-full h-6 overflow-hidden">
                    <div
                      className="h-full bg-orange-blueprint/60 flex items-center justify-end pr-2"
                      style={{ width: `${percentage}%` }}
                    >
                      <span className="text-xs text-white font-semibold">{percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                  <span className="text-sm text-gray-400 w-20 text-right">{rating.count.toLocaleString()}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function EducationInsights({ data }) {
  if (!data) return null

  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon="learning" size={20} className="text-blue-blueprint" />
        <h3 className="text-lg font-semibold text-white">Education Insights</h3>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div>
          <div className="text-xs text-gray-400 mb-1">Total Records</div>
          <div className="text-xl font-bold text-white">{data.total_education_records?.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">Verified Records</div>
          <div className="text-xl font-bold text-green-blueprint">{data.verified_records?.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">Verification Rate</div>
          <div className="text-xl font-bold text-blue-blueprint">{data.verification_rate?.toFixed(1)}%</div>
        </div>
      </div>

      {data.top_medical_schools && data.top_medical_schools.length > 0 && (
        <div>
          <div className="text-sm font-semibold text-gray-300 mb-3">Top Medical Schools</div>
          <div className="overflow-x-auto">
            <HTMLTable striped className="w-full" bordered={false}>
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase">
                  <th className="pb-3">School</th>
                  <th className="pb-3">Location</th>
                  <th className="pb-3 text-right">Graduates</th>
                </tr>
              </thead>
              <tbody>
                {data.top_medical_schools.map((school, idx) => (
                  <tr key={idx} className="text-sm">
                    <td className="py-2 text-white font-semibold">{school.name}</td>
                    <td className="py-2 text-gray-400">{school.location || 'N/A'}</td>
                    <td className="py-2 text-right text-blue-blueprint">{school.graduates}</td>
                  </tr>
                ))}
              </tbody>
            </HTMLTable>
          </div>
        </div>
      )}
    </div>
  )
}

function RelationshipMetrics({ data }) {
  if (!data) return null

  return (
    <Card className="bg-dark-3 border border-dark-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon="layout-hierarchy" size={18} className="text-blue-blueprint" />
        <h4 className="text-sm font-semibold text-white">Relationship Metrics</h4>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {data.practices_per_doctor && (
          <div>
            <div className="text-xs text-gray-400 mb-1">Avg Practices per Doctor</div>
            <div className="text-lg font-bold text-white">{data.practices_per_doctor.average?.toFixed(1)}</div>
            <div className="text-xs text-gray-500">Max: {data.practices_per_doctor.maximum}</div>
          </div>
        )}
        {data.doctors_per_hospital && (
          <div>
            <div className="text-xs text-gray-400 mb-1">Avg Doctors per Hospital</div>
            <div className="text-lg font-bold text-white">{data.doctors_per_hospital.average?.toFixed(1)}</div>
            <div className="text-xs text-gray-500">Max: {data.doctors_per_hospital.maximum}</div>
          </div>
        )}
      </div>
    </Card>
  )
}

export default function InsightsDashboard({ insightsData }) {
  if (!insightsData) {
    return <div className="p-6 text-gray-400">No insights data available</div>
  }

  return (
    <div className="p-6 space-y-6">
      {/* Growth Trends */}
      <GrowthMetrics data={insightsData.growth_trends} />

      {/* Geographic Distribution & Specializations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GeographicDistribution data={insightsData.geographic_distribution} />
        <SpecializationInsights data={insightsData.specialization_insights} />
      </div>

      {/* Data Source Effectiveness */}
      <DataSourceEffectiveness data={insightsData.data_source_effectiveness} />

      {/* Review Analytics */}
      <ReviewAnalytics data={insightsData.review_analytics} />

      {/* Education Insights */}
      {insightsData.education_insights && (
        <EducationInsights data={insightsData.education_insights} />
      )}

      {/* Bottom Row - Relationship Metrics */}
      <RelationshipMetrics data={insightsData.relationship_metrics} />
    </div>
  )
}
