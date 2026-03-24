import {
  Card,
  Tag,
  Icon,
  Spinner,
  HTMLTable,
  ProgressBar,
  Callout,
  Button,
} from '@blueprintjs/core';
import { useHealthOverview, useAnomalies } from '../../../../hooks/useAtlas';

/**
 * Health Observatory - Data quality monitoring and analytics
 */
export default function HealthObservatory({ models }) {
  // Use TanStack Query hooks
  const { data: healthData, isLoading: healthLoading, refetch: refetchHealth } = useHealthOverview();
  const { data: anomaliesData, isLoading: anomaliesLoading, refetch: refetchAnomalies } = useAnomalies();

  const anomalies = anomaliesData || [];
  const isLoading = healthLoading || anomaliesLoading;

  const getHealthColor = (score) => {
    if (score >= 90) return 'success';
    if (score >= 70) return 'warning';
    return 'danger';
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'danger';
      case 'high':
        return 'warning';
      case 'medium':
        return 'primary';
      default:
        return 'none';
    }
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
              <Icon icon="chart" size={24} className="mr-2" />
              Health Observatory
            </h2>
            <p className="text-gray-400">
              Real-time data quality monitoring and health metrics
            </p>
          </div>
          <Button
            icon="refresh"
            text="Refresh"
            onClick={() => {
              refetchHealth();
              refetchAnomalies();
            }}
          />
        </div>
      </div>

      {/* Overall Health */}
      <Card className="bg-dark-3 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Overall System Health</h3>
          <Tag
            large
            intent={getHealthColor(healthData?.overall_health || 0)}
            className="text-lg px-4 py-2"
          >
            {healthData?.overall_health?.toFixed(1)}%
          </Tag>
        </div>

        <ProgressBar
          intent={getHealthColor(healthData?.overall_health || 0)}
          value={healthData?.overall_health / 100 || 0}
          stripes={false}
        />
      </Card>

      {/* Recent Activity */}
      {healthData?.recent_activity && (
        <Card className="bg-dark-3 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Recent Activity (Last 24h)
          </h3>

          <div className="grid grid-cols-4 gap-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Total Changes</div>
              <div className="text-2xl font-bold text-white">
                {healthData.recent_activity.last_24h?.total_changes || 0}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Active Scripts</div>
              <div className="text-2xl font-bold text-blue-blueprint">
                {healthData.recent_activity.last_24h?.scripts_active?.length || 0}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Most Changed</div>
              <div className="text-sm font-semibold text-white truncate">
                {healthData.recent_activity.last_24h?.most_changed_model || 'N/A'}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Rollbacks</div>
              <div className="text-2xl font-bold text-orange-blueprint">
                {healthData.recent_activity.last_24h?.rollbacks || 0}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Model Health Grid */}
      <Card className="bg-dark-3 mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">
          Model Health Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {healthData?.models &&
            Object.entries(healthData.models).map(([modelName, modelHealth]) => (
              <Card key={modelName} className="bg-dark-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-white">{modelName}</h4>
                    <p className="text-xs text-gray-500">
                      {modelHealth.total_records?.toLocaleString() || 0} records
                    </p>
                  </div>
                  <Tag intent={getHealthColor(modelHealth.data_quality_score || 0)}>
                    {modelHealth.data_quality_score?.toFixed(1)}%
                  </Tag>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Completeness</span>
                    <span className="text-white">
                      {modelHealth.completeness_avg?.toFixed(1)}%
                    </span>
                  </div>
                  <ProgressBar
                    intent="primary"
                    value={modelHealth.completeness_avg / 100 || 0}
                    stripes={false}
                  />

                  <div className="grid grid-cols-3 gap-2 mt-3">
                    <div className="text-center">
                      <div className="text-xs text-gray-500">Changes</div>
                      <div className="text-sm font-semibold text-white">
                        {modelHealth.recent_changes || 0}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-gray-500">Anomalies</div>
                      <div className="text-sm font-semibold text-orange-blueprint">
                        {modelHealth.anomalies_detected || 0}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-gray-500">Duplicates</div>
                      <div className="text-sm font-semibold text-red-blueprint">
                        {modelHealth.duplicates_found || 0}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
        </div>
      </Card>

      {/* Top Scripts */}
      {healthData?.top_scripts && healthData.top_scripts.length > 0 && (
        <Card className="bg-dark-3 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Top Active Scripts
          </h3>

          <HTMLTable striped className="w-full">
            <thead>
              <tr>
                <th>Script Name</th>
                <th>Changes</th>
                <th>Success Rate</th>
                <th>Quality Impact</th>
              </tr>
            </thead>
            <tbody>
              {healthData.top_scripts.map((script) => (
                <tr key={script.script}>
                  <td className="font-mono text-sm">{script.script}</td>
                  <td>{script.changes}</td>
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
                      {script.success_rate?.toFixed(1)}%
                    </Tag>
                  </td>
                  <td>
                    <span
                      className={
                        script.avg_quality_impact > 0
                          ? 'text-green-blueprint'
                          : script.avg_quality_impact < 0
                          ? 'text-red-blueprint'
                          : 'text-gray-400'
                      }
                    >
                      {script.avg_quality_impact > 0 ? '+' : ''}
                      {script.avg_quality_impact?.toFixed(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </HTMLTable>
        </Card>
      )}

      {/* Anomalies */}
      {anomalies && anomalies.length > 0 && (
        <Card className="bg-dark-3">
          <h3 className="text-lg font-semibold text-white mb-4">
            <Icon icon="warning-sign" className="mr-2" />
            Detected Anomalies
          </h3>

          <div className="space-y-3">
            {anomalies.map((anomaly, index) => (
              <Callout
                key={index}
                intent={getSeverityColor(anomaly.severity)}
                icon="warning-sign"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Tag minimal>{anomaly.model}</Tag>
                      <span className="font-mono text-xs">#{anomaly.record_id}</span>
                      <Tag minimal intent={getSeverityColor(anomaly.severity)}>
                        {anomaly.severity}
                      </Tag>
                    </div>
                    <p className="text-sm">{anomaly.issue}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Detected: {new Date(anomaly.detected_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </Callout>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
