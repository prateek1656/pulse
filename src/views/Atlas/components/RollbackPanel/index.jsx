import { useState } from 'react';
import {
  Card,
  Button,
  HTMLSelect,
  InputGroup,
  Tag,
  Icon,
  Callout,
  Spinner,
  HTMLTable,
  Dialog,
  FormGroup,
  TextArea,
  Checkbox,
} from '@blueprintjs/core';
import atlasApi from '../../../../api/atlasApi';

/**
 * Rollback Control Panel - Execute single and bulk rollbacks
 */
export default function RollbackPanel({ models }) {
  const [rollbackMode, setRollbackMode] = useState('single'); // single | bulk
  const [selectedModel, setSelectedModel] = useState('');
  const [recordId, setRecordId] = useState('');
  const [targetVersion, setTargetVersion] = useState('');
  const [reason, setReason] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // Bulk rollback state
  const [bulkCriteria, setBulkCriteria] = useState({
    script: '',
    dateFrom: '',
    dateTo: '',
    strategy: 'to_previous_version',
  });
  const [bulkPreview, setBulkPreview] = useState(null);
  const [isDryRun, setIsDryRun] = useState(true);

  const handlePreview = async () => {
    setIsLoading(true);
    try {
      if (rollbackMode === 'single') {
        const data = await atlasApi.previewRollback(
          selectedModel,
          recordId,
          targetVersion
        );
        setPreviewData(data);
      } else {
        const data = await atlasApi.previewBulkRollback(
          selectedModel,
          bulkCriteria,
          reason
        );
        setBulkPreview(data);
      }
    } catch (error) {
      console.error('Preview failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecute = async () => {
    setIsLoading(true);
    try {
      if (rollbackMode === 'single') {
        await atlasApi.executeRollback(selectedModel, recordId, targetVersion, reason);
        alert('Rollback executed successfully!');
      } else {
        await atlasApi.executeBulkRollback(selectedModel, bulkCriteria, reason);
        alert('Bulk rollback executed successfully!');
      }
      setShowConfirmDialog(false);
      setPreviewData(null);
      setBulkPreview(null);
    } catch (error) {
      console.error('Rollback failed:', error);
      alert('Rollback failed: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">
          <Icon icon="undo" size={24} className="mr-2" />
          Rollback Control Panel
        </h2>
        <p className="text-gray-400">
          Preview and execute rollbacks with full audit trail
        </p>
      </div>

      <Callout intent="warning" icon="warning-sign" className="mb-6">
        <h4 className="font-semibold mb-2">Rollback Safety</h4>
        <ul className="text-sm space-y-1">
          <li>• Always preview before executing</li>
          <li>• Rollbacks create new versions (non-destructive)</li>
          <li>• All rollbacks are audited with reason</li>
          <li>• Bulk rollbacks should be tested with dry run first</li>
        </ul>
      </Callout>

      {/* Mode Selection */}
      <Card className="bg-dark-3 mb-6">
        <FormGroup label="Rollback Mode">
          <HTMLSelect
            large
            value={rollbackMode}
            onChange={(e) => setRollbackMode(e.target.value)}
            options={[
              { label: 'Single Record Rollback', value: 'single' },
              { label: 'Bulk Rollback by Criteria', value: 'bulk' },
            ]}
          />
        </FormGroup>
      </Card>

      {/* Single Rollback Form */}
      {rollbackMode === 'single' && (
        <Card className="bg-dark-3 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Single Record Rollback
          </h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <FormGroup label="Model">
              <HTMLSelect
                large
                fill
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                options={[
                  { label: 'Select model...', value: '' },
                  ...models.map((m) => ({ label: m.name, value: m.name })),
                ]}
              />
            </FormGroup>

            <FormGroup label="Record ID">
              <InputGroup
                large
                placeholder="Enter record ID..."
                value={recordId}
                onChange={(e) => setRecordId(e.target.value)}
              />
            </FormGroup>

            <FormGroup label="Target Version">
              <InputGroup
                large
                placeholder="Enter version number..."
                value={targetVersion}
                onChange={(e) => setTargetVersion(e.target.value)}
              />
            </FormGroup>
          </div>

          <FormGroup label="Reason for Rollback" labelInfo="(required)">
            <TextArea
              fill
              growVertically
              placeholder="Explain why you're rolling back this record..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </FormGroup>

          <Button
            large
            intent="primary"
            icon="eye-open"
            text="Preview Rollback"
            onClick={handlePreview}
            disabled={!selectedModel || !recordId || !targetVersion}
          />
        </Card>
      )}

      {/* Bulk Rollback Form */}
      {rollbackMode === 'bulk' && (
        <Card className="bg-dark-3 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Bulk Rollback Configuration
          </h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <FormGroup label="Model">
              <HTMLSelect
                large
                fill
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                options={[
                  { label: 'Select model...', value: '' },
                  ...models.map((m) => ({ label: m.name, value: m.name })),
                ]}
              />
            </FormGroup>

            <FormGroup label="Script Name">
              <InputGroup
                large
                placeholder="e.g., bad_script_v2"
                value={bulkCriteria.script}
                onChange={(e) =>
                  setBulkCriteria({ ...bulkCriteria, script: e.target.value })
                }
              />
            </FormGroup>

            <FormGroup label="Date From">
              <InputGroup
                large
                type="date"
                value={bulkCriteria.dateFrom}
                onChange={(e) =>
                  setBulkCriteria({ ...bulkCriteria, dateFrom: e.target.value })
                }
              />
            </FormGroup>

            <FormGroup label="Date To">
              <InputGroup
                large
                type="date"
                value={bulkCriteria.dateTo}
                onChange={(e) =>
                  setBulkCriteria({ ...bulkCriteria, dateTo: e.target.value })
                }
              />
            </FormGroup>

            <FormGroup label="Rollback Strategy">
              <HTMLSelect
                large
                fill
                value={bulkCriteria.strategy}
                onChange={(e) =>
                  setBulkCriteria({ ...bulkCriteria, strategy: e.target.value })
                }
                options={[
                  { label: 'To Previous Version', value: 'to_previous_version' },
                  { label: 'To Specific Date', value: 'to_date' },
                ]}
              />
            </FormGroup>
          </div>

          <FormGroup label="Reason for Bulk Rollback" labelInfo="(required)">
            <TextArea
              fill
              growVertically
              placeholder="Explain why you're rolling back these records..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </FormGroup>

          <div className="mb-4">
            <Checkbox
              checked={isDryRun}
              onChange={(e) => setIsDryRun(e.target.checked)}
              label="Dry Run (recommended for first attempt)"
            />
          </div>

          <Button
            large
            intent="primary"
            icon="eye-open"
            text={isDryRun ? 'Preview (Dry Run)' : 'Preview Execution'}
            onClick={handlePreview}
            disabled={!selectedModel || !bulkCriteria.script}
          />
        </Card>
      )}

      {/* Preview Results */}
      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <Spinner size={50} />
        </div>
      ) : rollbackMode === 'single' && previewData ? (
        <Card className="bg-dark-3 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Rollback Preview
          </h3>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Current Version</div>
              <div className="text-2xl font-bold text-white">
                {previewData.current_version}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Target Version</div>
              <div className="text-2xl font-bold text-blue-blueprint">
                {previewData.target_version}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Fields Affected</div>
              <div className="text-2xl font-bold text-orange-blueprint">
                {previewData.preview?.fields_affected || 0}
              </div>
            </div>
          </div>

          {previewData.preview && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <h4 className="text-sm font-semibold text-gray-400 mb-2">Before</h4>
                <Card className="bg-dark-4">
                  <pre className="text-xs">
                    {JSON.stringify(previewData.preview.before, null, 2)}
                  </pre>
                </Card>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-400 mb-2">After</h4>
                <Card className="bg-dark-4">
                  <pre className="text-xs">
                    {JSON.stringify(previewData.preview.after, null, 2)}
                  </pre>
                </Card>
              </div>
            </div>
          )}

          {previewData.impact?.can_rollback ? (
            <Button
              large
              intent="warning"
              icon="undo"
              text="Execute Rollback"
              onClick={() => setShowConfirmDialog(true)}
              disabled={!reason}
            />
          ) : (
            <Callout intent="danger" icon="error">
              This record cannot be rolled back
            </Callout>
          )}
        </Card>
      ) : rollbackMode === 'bulk' && bulkPreview ? (
        <Card className="bg-dark-3">
          <h3 className="text-lg font-semibold text-white mb-4">
            Bulk Rollback Preview
          </h3>

          <div className="grid grid-cols-4 gap-4 mb-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Affected Records</div>
              <div className="text-2xl font-bold text-white">
                {bulkPreview.affected_records}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Will Execute</div>
              <div className="text-2xl font-bold text-green-blueprint">
                {bulkPreview.rollbacks_executed || 0}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Will Fail</div>
              <div className="text-2xl font-bold text-red-blueprint">
                {bulkPreview.rollbacks_failed || 0}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Total Versions</div>
              <div className="text-2xl font-bold text-white">
                {bulkPreview.summary?.total_versions_reverted || 0}
              </div>
            </div>
          </div>

          {!isDryRun && (
            <Button
              large
              intent="danger"
              icon="undo"
              text="Execute Bulk Rollback"
              onClick={() => setShowConfirmDialog(true)}
              disabled={!reason}
            />
          )}
        </Card>
      ) : null}

      {/* Confirmation Dialog */}
      <Dialog
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        title="Confirm Rollback"
        icon="warning-sign"
      >
        <div className="p-4">
          <Callout intent="danger" className="mb-4">
            <h4 className="font-semibold mb-2">Are you absolutely sure?</h4>
            <p className="text-sm">
              This action will rollback{' '}
              {rollbackMode === 'single'
                ? 'this record'
                : `${bulkPreview?.affected_records || 0} records`}
              . A new version will be created in the audit trail.
            </p>
          </Callout>

          <FormGroup label="Reason">
            <Card className="bg-dark-4">
              <p className="text-sm">{reason}</p>
            </Card>
          </FormGroup>
        </div>

        <div className="flex justify-end gap-2 p-4 border-t border-dark-5">
          <Button text="Cancel" onClick={() => setShowConfirmDialog(false)} />
          <Button
            intent="danger"
            icon="undo"
            text="Confirm Rollback"
            onClick={handleExecute}
            loading={isLoading}
          />
        </div>
      </Dialog>
    </div>
  );
}
