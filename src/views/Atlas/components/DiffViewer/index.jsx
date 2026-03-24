import { useState, useEffect } from 'react';
import {
  Card,
  Button,
  HTMLSelect,
  Icon,
  Callout,
  Spinner,
  Tag,
} from '@blueprintjs/core';
import { useRecordHistory, useRecordDiff } from '../../../../hooks/useAtlas';

/**
 * Diff Viewer - Visual comparison between versions
 */
export default function DiffViewer({ model, record }) {
  const [fromVersion, setFromVersion] = useState(null);
  const [toVersion, setToVersion] = useState(null);

  // Use TanStack Query hooks
  const { data: historyData } = useRecordHistory(model, record?.id);
  const { data: diffData, isLoading } = useRecordDiff(
    model,
    record?.id,
    fromVersion,
    toVersion
  );

  // Auto-select last two versions when history loads
  useEffect(() => {
    if (historyData?.history && historyData.history.length >= 2) {
      if (!toVersion) setToVersion(historyData.history[0].version);
      if (!fromVersion) setFromVersion(historyData.history[1].version);
    }
  }, [historyData]);

  const getDiffTypeColor = (type) => {
    switch (type) {
      case 'changed':
        return 'warning';
      case 'added':
        return 'success';
      case 'removed':
        return 'danger';
      default:
        return 'none';
    }
  };

  const versions = historyData?.history || [];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">
          <Icon icon="git-commit" size={24} className="mr-2" />
          Diff Viewer: {model} #{record?.id}
        </h2>
        <p className="text-gray-400">
          Compare any two versions to see exactly what changed
        </p>
      </div>

      {/* Version Selector */}
      <Card className="bg-dark-3 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="text-xs text-gray-500 uppercase mb-2 block">
              From Version
            </label>
            <HTMLSelect
              large
              fill
              value={fromVersion || ''}
              onChange={(e) => setFromVersion(parseInt(e.target.value))}
              options={[
                { label: 'Select version...', value: '' },
                ...versions.map((v) => ({
                  label: `Version ${v.version} - ${new Date(v.timestamp).toLocaleString()}`,
                  value: v.version,
                })),
              ]}
            />
          </div>

          <Icon icon="arrow-right" size={24} className="text-gray-500 mt-6" />

          <div className="flex-1">
            <label className="text-xs text-gray-500 uppercase mb-2 block">
              To Version
            </label>
            <HTMLSelect
              large
              fill
              value={toVersion || ''}
              onChange={(e) => setToVersion(parseInt(e.target.value))}
              options={[
                { label: 'Select version...', value: '' },
                ...versions.map((v) => ({
                  label: `Version ${v.version} - ${new Date(v.timestamp).toLocaleString()}`,
                  value: v.version,
                })),
              ]}
            />
          </div>

          <div className="text-xs text-gray-500 mt-2">
            Diff will auto-load when both versions are selected
          </div>
        </div>
      </Card>

      {/* Diff Results */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Spinner size={50} />
        </div>
      ) : diffData ? (
        <>
          {/* Summary */}
          <Card className="bg-dark-3 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Diff Summary
                </h3>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-400">
                    {diffData.from_version?.timestamp &&
                      new Date(diffData.from_version.timestamp).toLocaleString()}
                  </span>
                  <Icon icon="arrow-right" size={12} className="text-gray-500" />
                  <span className="text-gray-400">
                    {diffData.to_version?.timestamp &&
                      new Date(diffData.to_version.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-blueprint">
                    {diffData.summary?.fields_added || 0}
                  </div>
                  <div className="text-xs text-gray-500">Added</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-blueprint">
                    {diffData.summary?.fields_changed || 0}
                  </div>
                  <div className="text-xs text-gray-500">Changed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-blueprint">
                    {diffData.summary?.fields_removed || 0}
                  </div>
                  <div className="text-xs text-gray-500">Removed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-500">
                    {diffData.summary?.fields_unchanged || 0}
                  </div>
                  <div className="text-xs text-gray-500">Unchanged</div>
                </div>
              </div>
            </div>
          </Card>

          {/* Side-by-side Diff */}
          <Card className="bg-dark-3">
            <h3 className="text-lg font-semibold text-white mb-4">
              Field-by-Field Comparison
            </h3>

            <div className="space-y-2">
              {diffData.diff &&
                Object.entries(diffData.diff).map(([field, change]) => (
                  <Card
                    key={field}
                    className={`
                      bg-dark-4 border-l-4
                      ${
                        change.type === 'changed'
                          ? 'border-orange-blueprint'
                          : change.type === 'added'
                          ? 'border-green-blueprint'
                          : change.type === 'removed'
                          ? 'border-red-blueprint'
                          : 'border-gray-600'
                      }
                    `}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-mono text-sm text-white font-semibold">
                            {field}
                          </span>
                          <Tag minimal intent={getDiffTypeColor(change.type)}>
                            {change.type}
                          </Tag>
                        </div>

                        {change.type === 'changed' ? (
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <div className="text-xs text-gray-500 mb-1">Old Value</div>
                              <Card className="bg-red-blueprint/10 border border-red-blueprint/30">
                                <pre className="text-xs text-red-blueprint font-mono overflow-x-auto">
                                  {JSON.stringify(change.old, null, 2)}
                                </pre>
                              </Card>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500 mb-1">New Value</div>
                              <Card className="bg-green-blueprint/10 border border-green-blueprint/30">
                                <pre className="text-xs text-green-blueprint font-mono overflow-x-auto">
                                  {JSON.stringify(change.new, null, 2)}
                                </pre>
                              </Card>
                            </div>
                          </div>
                        ) : change.type === 'added' ? (
                          <Card className="bg-green-blueprint/10 border border-green-blueprint/30">
                            <pre className="text-xs text-green-blueprint font-mono overflow-x-auto">
                              {JSON.stringify(change.value, null, 2)}
                            </pre>
                          </Card>
                        ) : change.type === 'removed' ? (
                          <Card className="bg-red-blueprint/10 border border-red-blueprint/30">
                            <pre className="text-xs text-red-blueprint font-mono overflow-x-auto">
                              {JSON.stringify(change.value, null, 2)}
                            </pre>
                          </Card>
                        ) : (
                          <Card className="bg-dark-5">
                            <pre className="text-xs text-gray-500 font-mono overflow-x-auto">
                              {JSON.stringify(change.value, null, 2)}
                            </pre>
                          </Card>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          </Card>
        </>
      ) : (
        <Callout intent="primary" icon="info-sign">
          Select two versions above to view the diff
        </Callout>
      )}
    </div>
  );
}
