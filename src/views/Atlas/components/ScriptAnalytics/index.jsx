import { useState } from 'react';
import {
  Card,
  Tag,
  Icon,
  Spinner,
  HTMLTable,
  Button,
  HTMLSelect,
  Callout,
} from '@blueprintjs/core';
import { useScriptAnalytics } from '../../../../hooks/useAtlas';

/**
 * Script Analytics - Analyze script performance and impact
 */
export default function ScriptAnalytics({ models }) {
  const [timeRange, setTimeRange] = useState(7); // days

  // Use TanStack Query hook
  const { data: scriptData, isLoading, refetch } = useScriptAnalytics(timeRange);

  const getImpactColor = (impact) => {
    if (impact > 5) return 'success';
    if (impact > 0) return 'primary';
    if (impact > -5) return 'warning';
    return 'danger';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size={50} />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">
              <Icon icon="code" size={24} className="mr-2" />
              Script Analytics
            </h2>
            <p className="text-gray-400">
              Monitor script performance, changes, and data quality impact
            </p>
          </div>

          <div className="flex items-center gap-2">
            <HTMLSelect
              large
              value={timeRange}
              onChange={(e) => setTimeRange(parseInt(e.target.value))}
              options={[
                { label: 'Last 7 days', value: 7 },
                { label: 'Last 30 days', value: 30 },
                { label: 'Last 90 days', value: 90 },
              ]}
            />
            <Button
              icon="refresh"
              text="Refresh"
              onClick={() => refetch()}
            />
          </div>
        </div>
      </div>

      {!scriptData ? (
        <Callout icon="info-sign">
          No script analytics data available
        </Callout>
      ) : (
        <>
          {/* Overview Cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <Card className="bg-dark-3">
              <div className="text-xs text-gray-500 mb-1">Total Scripts</div>
              <div className="text-2xl font-bold text-white">
                {scriptData.total_scripts || 0}
              </div>
            </Card>
            <Card className="bg-dark-3">
              <div className="text-xs text-gray-500 mb-1">Total Changes</div>
              <div className="text-2xl font-bold text-blue-blueprint">
                {scriptData.total_changes?.toLocaleString() || 0}
              </div>
            </Card>
            <Card className="bg-dark-3">
              <div className="text-xs text-gray-500 mb-1">Avg Success Rate</div>
              <div className="text-2xl font-bold text-green-blueprint">
                {scriptData.avg_success_rate?.toFixed(1) || 0}%
              </div>
            </Card>
            <Card className="bg-dark-3">
              <div className="text-xs text-gray-500 mb-1">Models Affected</div>
              <div className="text-2xl font-bold text-white">
                {scriptData.models_affected?.length || 0}
              </div>
            </Card>
          </div>

          {/* Script Performance Table */}
          <Card className="bg-dark-3 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              Script Performance Breakdown
            </h3>

            <div className="overflow-x-auto">
              <HTMLTable striped className="w-full">
                <thead>
                  <tr>
                    <th>Script Name</th>
                    <th>Total Runs</th>
                    <th>Total Changes</th>
                    <th>Success Rate</th>
                    <th>Avg Duration</th>
                    <th>Models Affected</th>
                    <th>Quality Impact</th>
                    <th>Last Run</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {scriptData.scripts?.map((script) => (
                    <tr key={script.name}>
                      <td className="font-mono text-sm font-semibold">
                        {script.name}
                      </td>
                      <td>{script.total_runs || 0}</td>
                      <td>{script.total_changes?.toLocaleString() || 0}</td>
                      <td>
                        <Tag
                          minimal
                          intent={
                            script.success_rate >= 95
                              ? 'success'
                              : script.success_rate >= 80
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {script.success_rate?.toFixed(1) || 0}%
                        </Tag>
                      </td>
                      <td className="text-xs">
                        {script.avg_duration
                          ? `${script.avg_duration.toFixed(1)}s`
                          : '-'}
                      </td>
                      <td className="text-xs">
                        {script.models_affected?.join(', ') || '-'}
                      </td>
                      <td>
                        <Tag
                          minimal
                          intent={getImpactColor(script.quality_impact || 0)}
                        >
                          {script.quality_impact > 0 ? '+' : ''}
                          {script.quality_impact?.toFixed(1) || 0}
                        </Tag>
                      </td>
                      <td className="text-xs">
                        {script.last_run
                          ? new Date(script.last_run).toLocaleString()
                          : '-'}
                      </td>
                      <td>
                        <Tag
                          minimal
                          intent={
                            script.status === 'active'
                              ? 'success'
                              : script.status === 'warning'
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {script.status || 'unknown'}
                        </Tag>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </HTMLTable>
            </div>
          </Card>

          {/* Model Impact */}
          <Card className="bg-dark-3 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              Impact by Model
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scriptData.model_impact?.map((modelImpact) => (
                <Card key={modelImpact.model} className="bg-dark-4">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-white">
                      {modelImpact.model}
                    </h4>
                    <Tag minimal intent="primary">
                      {modelImpact.total_changes} changes
                    </Tag>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Scripts Active</span>
                      <span className="text-white">
                        {modelImpact.scripts_count}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Records Affected</span>
                      <span className="text-white">
                        {modelImpact.records_affected?.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Most Active Script</span>
                      <span className="text-blue-blueprint font-mono">
                        {modelImpact.most_active_script}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>

          {/* Recent Activity Timeline */}
          <Card className="bg-dark-3">
            <h3 className="text-lg font-semibold text-white mb-4">
              Recent Script Activity
            </h3>

            <div className="space-y-3">
              {scriptData.recent_activity?.map((activity, index) => (
                <Card
                  key={index}
                  className="bg-dark-4 border-l-4"
                  style={{
                    borderLeftColor:
                      activity.status === 'success'
                        ? '#0f9960'
                        : activity.status === 'warning'
                        ? '#f29d49'
                        : '#db3737',
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-mono text-sm text-white font-semibold">
                          {activity.script}
                        </span>
                        <Tag minimal>{activity.model}</Tag>
                        <span className="text-xs text-gray-500">
                          {new Date(activity.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span>
                          <Icon icon="changes" size={10} className="mr-1" />
                          {activity.changes_made} changes
                        </span>
                        <span>
                          <Icon icon="time" size={10} className="mr-1" />
                          {activity.duration?.toFixed(1)}s
                        </span>
                        {activity.operation && (
                          <span>
                            <Icon icon="cog" size={10} className="mr-1" />
                            {activity.operation}
                          </span>
                        )}
                      </div>
                    </div>

                    <Tag
                      minimal
                      intent={
                        activity.status === 'success'
                          ? 'success'
                          : activity.status === 'warning'
                          ? 'warning'
                          : 'danger'
                      }
                    >
                      {activity.status}
                    </Tag>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
