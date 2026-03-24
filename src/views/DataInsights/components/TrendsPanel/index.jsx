import { useState } from 'react'
import { Icon, HTMLSelect, Card, Tag, HTMLTable, Spinner } from '@blueprintjs/core'
import { useDataQualityTrends } from '../../../../hooks/useInsights'

function TrendsFilters({ days, setDays }) {
  return (
    <div className="bg-dark-2 border-b border-dark-5 px-6 py-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-400">Time Period:</span>
        <HTMLSelect
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          minimal
        >
          <option value="7">Last 7 Days</option>
          <option value="14">Last 14 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="60">Last 60 Days</option>
          <option value="90">Last 90 Days</option>
        </HTMLSelect>
      </div>
    </div>
  )
}

function CompletenessDistribution({ data }) {
  if (!data || data.length === 0) return null

  const total = data.reduce((sum, item) => sum + item.count, 0)

  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon icon="chart" size={20} className="text-blue-blueprint" />
        <h3 className="text-lg font-semibold text-white">Completeness Distribution</h3>
      </div>

      <div className="space-y-3">
        {data.map((item, idx) => {
          const percentage = total > 0 ? (item.count / total) * 100 : 0
          return (
            <div key={idx}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-400">{item.completeness_range}%</span>
                <span className="text-sm text-white font-semibold">{item.count.toLocaleString()}</span>
              </div>
              <div className="bg-dark-3 rounded-full h-6 overflow-hidden">
                <div
                  className="h-full bg-blue-blueprint/60 flex items-center justify-end pr-2"
                  style={{ width: `${percentage}%` }}
                >
                  {percentage > 10 && (
                    <span className="text-xs text-white font-semibold">
                      {percentage.toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-dark-5 text-sm text-gray-400">
        <span>Total profiles: </span>
        <span className="text-white font-semibold">{total.toLocaleString()}</span>
      </div>
    </div>
  )
}

function DailyTrendsTable({ data }) {
  if (!data || data.length === 0) return null

  // Calculate totals and averages
  const totals = data.reduce(
    (acc, day) => ({
      doctors: acc.doctors + day.doctors_created,
      hospitals: acc.hospitals + day.hospitals_created,
      reviews: acc.reviews + day.reviews_created,
    }),
    { doctors: 0, hospitals: 0, reviews: 0 }
  )

  const averages = {
    doctors: totals.doctors / data.length,
    hospitals: totals.hospitals / data.length,
    reviews: totals.reviews / data.length,
  }

  return (
    <div className="bg-dark-2 rounded-lg border border-dark-5 overflow-hidden">
      <div className="px-6 py-4 border-b border-dark-5">
        <h3 className="text-lg font-semibold text-white">Daily Creation Trends</h3>
        <p className="text-sm text-gray-400 mt-1">
          Daily activity over the selected period
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 p-6 border-b border-dark-5">
        <Card className="bg-dark-3 border border-dark-5">
          <div className="text-xs text-gray-400 mb-1">Total Doctors Created</div>
          <div className="text-xl font-bold text-green-blueprint">{totals.doctors}</div>
          <div className="text-xs text-gray-500 mt-1">
            Avg: {averages.doctors.toFixed(1)}/day
          </div>
        </Card>
        <Card className="bg-dark-3 border border-dark-5">
          <div className="text-xs text-gray-400 mb-1">Total Hospitals Created</div>
          <div className="text-xl font-bold text-blue-blueprint">{totals.hospitals}</div>
          <div className="text-xs text-gray-500 mt-1">
            Avg: {averages.hospitals.toFixed(1)}/day
          </div>
        </Card>
        <Card className="bg-dark-3 border border-dark-5">
          <div className="text-xs text-gray-400 mb-1">Total Reviews Created</div>
          <div className="text-xl font-bold text-orange-blueprint">{totals.reviews}</div>
          <div className="text-xs text-gray-500 mt-1">
            Avg: {averages.reviews.toFixed(1)}/day
          </div>
        </Card>
      </div>

      {/* Daily Trends Table */}
      <div className="overflow-x-auto max-h-96">
        <HTMLTable striped className="w-full" bordered={false}>
          <thead className="sticky top-0 bg-dark-3">
            <tr className="text-left text-xs text-gray-400 uppercase">
              <th className="p-4">Date</th>
              <th className="p-4 text-right">Doctors</th>
              <th className="p-4 text-right">Hospitals</th>
              <th className="p-4 text-right">Reviews</th>
            </tr>
          </thead>
          <tbody>
            {data.slice().reverse().map((day, idx) => (
              <tr key={idx} className="text-sm hover:bg-dark-3">
                <td className="p-4 text-white font-medium">
                  {new Date(day.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </td>
                <td className="p-4 text-right">
                  <span className={`font-semibold ${
                    day.doctors_created > averages.doctors ? 'text-green-blueprint' : 'text-gray-400'
                  }`}>
                    {day.doctors_created}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <span className={`font-semibold ${
                    day.hospitals_created > averages.hospitals ? 'text-blue-blueprint' : 'text-gray-400'
                  }`}>
                    {day.hospitals_created}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <span className={`font-semibold ${
                    day.reviews_created > averages.reviews ? 'text-orange-blueprint' : 'text-gray-400'
                  }`}>
                    {day.reviews_created}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </HTMLTable>
      </div>
    </div>
  )
}

export default function TrendsPanel() {
  const [days, setDays] = useState(30)

  const { data, isLoading, error } = useDataQualityTrends({ days })

  return (
    <div className="h-full flex flex-col">
      <TrendsFilters days={days} setDays={setDays} />

      <div className="flex-1 overflow-auto p-6">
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
            <p className="text-gray-400">Failed to load trends data</p>
            <p className="text-sm text-gray-500 mt-2">{error.message}</p>
          </div>
        )}

        {/* Trends Content */}
        {data && !isLoading && (
          <div className="space-y-6">
            {/* Period Info */}
            <div className="bg-dark-2 rounded-lg border border-dark-5 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-400">Analysis Period</div>
                  <div className="text-lg font-semibold text-white mt-1">
                    {new Date(data.start_date).toLocaleDateString()} - {new Date(data.end_date).toLocaleDateString()}
                  </div>
                </div>
                <Tag large intent="primary">
                  {data.period_days} days
                </Tag>
              </div>
            </div>

            {/* Daily Trends */}
            <DailyTrendsTable data={data.daily_trends} />

            {/* Completeness Distribution */}
            <CompletenessDistribution data={data.completeness_distribution} />
          </div>
        )}

        {/* Empty State */}
        {data && !data.daily_trends && !isLoading && (
          <div className="text-center py-12">
            <Icon icon="timeline-line-chart" size={48} className="text-gray-600 mb-4" />
            <p className="text-gray-400">No trends data available</p>
          </div>
        )}
      </div>
    </div>
  )
}
