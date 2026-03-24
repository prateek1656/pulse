import { useState } from 'react';
import {
  Card,
  Button,
  Tag,
  Icon,
  Callout,
  Spinner,
  HTMLTable,
  Collapse,
  Dialog,
} from '@blueprintjs/core';
import { useRecordHistory, useExecuteRollback } from '../../../../hooks/useAtlas';

/**
 * Time Travel Viewer - Git-style history timeline
 */
export default function TimeTravelViewer({ model, record, onViewDiff }) {
  const [expandedVersions, setExpandedVersions] = useState(new Set());
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [showRollbackDialog, setShowRollbackDialog] = useState(false);

  // Use TanStack Query hook for caching
  const { data: historyData, isLoading, refetch, error } = useRecordHistory(model, record?.id);
  const executeRollback = useExecuteRollback();

  console.log('TimeTravelViewer props:', { model, recordId: record?.id, isLoading, hasData: !!historyData, error });

  const toggleVersion = (version) => {
    const newExpanded = new Set(expandedVersions);
    if (newExpanded.has(version)) {
      newExpanded.delete(version);
    } else {
      newExpanded.add(version);
    }
    setExpandedVersions(newExpanded);
  };

  const handleRollback = (version) => {
    setSelectedVersion(version);
    setShowRollbackDialog(true);
  };

  const getHistoryTypeColor = (type) => {
    switch (type) {
      case 'create':
        return 'success';
      case 'update':
        return 'primary';
      case 'delete':
        return 'danger';
      default:
        return 'none';
    }
  };

  if (!model || !record?.id) {
    return (
      <Callout intent="warning" icon="info-sign">
        <h4 className="font-semibold mb-2">No Record Selected</h4>
        <p className="text-sm">Please select a record from the Model Explorer to view its history.</p>
      </Callout>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size={50} />
        <p className="text-gray-400 ml-4">Loading history for {model} #{record.id}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Callout intent="danger" icon="error">
        <h4 className="font-semibold mb-2">Error Loading History</h4>
        <p className="text-sm">{error.message}</p>
        <Button className="mt-2" onClick={() => refetch()}>Retry</Button>
      </Callout>
    );
  }

  if (!historyData) {
    return (
      <Callout intent="warning" icon="info-sign">
        <h4 className="font-semibold mb-2">No History Data</h4>
        <p className="text-sm">No history found for this record.</p>
        <Button className="mt-2" onClick={() => refetch()}>Refresh</Button>
      </Callout>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Time Travel: {model} #{record?.id}
            </h2>
            <p className="text-gray-400">
              Complete version history with rollback capabilities
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              icon="refresh"
              text="Refresh"
              onClick={() => refetch()}
            />
            <Button
              intent="primary"
              icon="git-commit"
              text="View Diff"
              onClick={onViewDiff}
            />
          </div>
        </div>

        {/* Analytics */}
        {historyData.analytics && (
          <div className="grid grid-cols-4 gap-4 mt-6">
            <Card className="bg-dark-3">
              <div className="text-xs text-gray-500 mb-1">Total Versions</div>
              <div className="text-2xl font-bold text-white">
                {historyData.analytics.total_versions}
              </div>
            </Card>
            <Card className="bg-dark-3">
              <div className="text-xs text-gray-500 mb-1">Most Active Script</div>
              <div className="text-sm font-semibold text-blue-blueprint truncate">
                {historyData.analytics.most_active_script || 'N/A'}
              </div>
            </Card>
            <Card className="bg-dark-3">
              <div className="text-xs text-gray-500 mb-1">Most Changed Fields</div>
              <div className="text-xs">
                {historyData.analytics.most_changed_fields?.slice(0, 2).join(', ') || 'N/A'}
              </div>
            </Card>
            <Card className="bg-dark-3">
              <div className="text-xs text-gray-500 mb-1">Update Frequency</div>
              <div className="text-sm font-semibold text-white">
                {historyData.analytics.update_frequency || 'N/A'}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Git-style Timeline */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Icon icon="history" size={20} />
          Commit History
        </h3>

        {historyData.history?.map((version, index) => (
          <Card
            key={version.version}
            className="bg-dark-3 border-l-4"
            style={{
              borderLeftColor:
                index === 0
                  ? '#48aff0'
                  : version.history_type === 'create'
                  ? '#0f9960'
                  : version.history_type === 'delete'
                  ? '#db3737'
                  : '#5c7080',
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {/* Commit Header */}
                <div className="flex items-center gap-3 mb-2">
                  <Tag intent={getHistoryTypeColor(version.history_type)}>
                    {version.history_type?.toUpperCase()}
                  </Tag>
                  <span className="font-mono text-sm text-gray-400">
                    Version {version.version}
                  </span>
                  {index === 0 && (
                    <Tag intent="primary" icon="star">
                      CURRENT
                    </Tag>
                  )}
                  <span className="text-xs text-gray-500">
                    {new Date(version.timestamp).toLocaleString()}
                  </span>
                </div>

                {/* Commit Message */}
                <div className="mb-2">
                  <p className="text-white">{version.history_reason || 'No reason provided'}</p>
                </div>

                {/* Metadata */}
                {version.metadata && (
                  <div className="flex items-center gap-4 text-xs text-gray-400 mb-2">
                    {version.metadata.source_script && (
                      <span>
                        <Icon icon="code" size={12} className="mr-1" />
                        {version.metadata.source_script}
                      </span>
                    )}
                    {version.metadata.operation_type && (
                      <span>
                        <Icon icon="cog" size={12} className="mr-1" />
                        {version.metadata.operation_type}
                      </span>
                    )}
                    {version.metadata.bucket_id && (
                      <span>
                        <Icon icon="cube" size={12} className="mr-1" />
                        {version.metadata.bucket_id}
                      </span>
                    )}
                  </div>
                )}

                {/* Changes Summary */}
                {version.changes && Object.keys(version.changes).length > 0 && (
                  <div className="mb-2">
                    <Button
                      small
                      minimal
                      icon={expandedVersions.has(version.version) ? 'chevron-down' : 'chevron-right'}
                      text={`${Object.keys(version.changes).length} field(s) changed`}
                      onClick={() => toggleVersion(version.version)}
                    />
                  </div>
                )}

                {/* Expanded Changes */}
                <Collapse isOpen={expandedVersions.has(version.version)}>
                  <Card className="bg-dark-4 mt-2">
                    <HTMLTable condensed className="w-full">
                      <thead>
                        <tr>
                          <th>Field</th>
                          <th>Old Value</th>
                          <th>New Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {version.changes &&
                          Object.entries(version.changes).map(([field, change]) => (
                            <tr key={field}>
                              <td className="font-mono text-xs">{field}</td>
                              <td className="text-red-blueprint font-mono text-xs">
                                {JSON.stringify(change.old)}
                              </td>
                              <td className="text-green-blueprint font-mono text-xs">
                                {JSON.stringify(change.new)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </HTMLTable>
                  </Card>
                </Collapse>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                {version.can_rollback && index !== 0 && (
                  <Button
                    small
                    intent="warning"
                    icon="undo"
                    text="Rollback"
                    onClick={() => handleRollback(version)}
                  />
                )}
                <Button
                  small
                  minimal
                  icon="code"
                  title="View Snapshot"
                  onClick={() => toggleVersion(version.version)}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Rollback Confirmation Dialog */}
      <Dialog
        isOpen={showRollbackDialog}
        onClose={() => setShowRollbackDialog(false)}
        title="Confirm Rollback"
        icon="undo"
      >
        <div className="p-4">
          <Callout intent="warning" className="mb-4">
            This will rollback the record to version {selectedVersion?.version}.
            This action creates a new version in the history.
          </Callout>
          {selectedVersion && (
            <div className="mb-4">
              <p className="text-sm text-gray-400 mb-2">Rolling back to:</p>
              <Card className="bg-dark-4">
                <p className="text-xs font-mono">{selectedVersion.history_reason}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(selectedVersion.timestamp).toLocaleString()}
                </p>
              </Card>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 p-4 border-t border-dark-5">
          <Button text="Cancel" onClick={() => setShowRollbackDialog(false)} />
          <Button
            intent="warning"
            icon="undo"
            text="Confirm Rollback"
            loading={executeRollback.isPending}
            onClick={async () => {
              try {
                await executeRollback.mutateAsync({
                  modelName: model,
                  recordId: record?.id,
                  toVersion: selectedVersion?.version,
                  reason: 'Manual rollback from Time Travel Viewer',
                });
                setShowRollbackDialog(false);
                refetch();
              } catch (error) {
                console.error('Rollback failed:', error);
              }
            }}
          />
        </div>
      </Dialog>
    </div>
  );
}
