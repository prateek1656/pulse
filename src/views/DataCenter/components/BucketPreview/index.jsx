import { useState } from 'react';
import { Icon, Tag, Button, Spinner } from '@blueprintjs/core';
import { getStatusColor } from '../../constants';
import { useBucketDetail } from '../../../../hooks/useBuckets';
import ValidationIssues from './ValidationIssues';
import OperationTransformations from './OperationTransformations';
import PerformanceEstimate from './PerformanceEstimate';

export default function BucketPreview({ bucket, onClose, onRefreshList }) {
  const [actionError, setActionError] = useState(null);

  // Fetch bucket detail with operation preview
  const {
    bucket: bucketDetail,
    loading,
    error,
    refresh,
    retry,
    cancel,
    isRetrying,
    isCancelling,
    loadMoreOperations,
    isLoadingMore
  } = useBucketDetail(bucket?.id);

  // Extract operation preview from bucket detail
  const previewData = bucketDetail?.operation_preview || null;
  
  if (!bucket) {
    return (
      <div className="flex items-center justify-center h-screen overflow-scroll">
        <div className="text-center">
          <Icon icon="selection" size={48} className="text-gray-700 mb-4" />
          <h3 className="text-lg text-gray-400 mb-2">Select a bucket to preview</h3>
          <p className="text-sm text-gray-600">Click on any bucket to see impact analysis and operation details</p>
        </div>
      </div>
    );
  }

  // Handle retry action
  const handleRetry = async () => {
    try {
      setActionError(null);
      await retry();
      // Refresh the bucket list
      if (onRefreshList) {
        onRefreshList();
      }
      // Close preview
      onClose();
    } catch (err) {
      console.error('Error retrying bucket:', err);
      setActionError(err.message || 'Failed to retry bucket');
    }
  };

  // Handle cancel action
  const handleCancel = async () => {
    try {
      setActionError(null);
      await cancel();
      // Refresh the bucket list
      if (onRefreshList) {
        onRefreshList();
      }
      // Close preview
      onClose();
    } catch (err) {
      console.error('Error cancelling bucket:', err);
      setActionError(err.message || 'Failed to cancel bucket');
    }
  };

  if (loading && !previewData) {
    return (
      <div className="flex items-center justify-center h-screen overflow-scroll">
        <div className="text-center">
          <Spinner size={48} className="mb-4" />
          <h3 className="text-lg text-gray-400 mb-2">Loading preview...</h3>
          <p className="text-sm text-gray-600">Fetching operation details</p>
        </div>
      </div>
    );
  }

  if (error && !previewData) {
    return (
      <div className="flex items-center justify-center h-screen overflow-scroll">
        <div className="text-center max-w-md">
          <Icon icon="error" size={48} className="text-red-400 mb-4" />
          <h3 className="text-lg text-red-400 mb-2">Error Loading Preview</h3>
          <p className="text-sm text-gray-400 mb-4">{error}</p>
          <Button intent="primary" icon="refresh" text="Retry" onClick={refresh} />
        </div>
      </div>
    );
  }

  // If no previewData available, show a message
  if (!previewData) {
    return (
      <div className="flex items-center justify-center h-screen overflow-scroll">
        <div className="text-center">
          <Icon icon="document" size={48} className="text-gray-700 mb-4" />
          <h3 className="text-lg text-gray-400 mb-2">No preview data available</h3>
          <p className="text-sm text-gray-600 mb-4">Unable to load preview for this bucket</p>
          <Button intent="primary" icon="refresh" text="Retry" onClick={refresh} />
        </div>
      </div>
    );
  }

  // Use bucketDetail for detailed info, fallback to bucket prop
  const displayBucket = bucketDetail || bucket;
  const dataTypes = displayBucket.data_types || [];
  const displayType = dataTypes.length > 0
    ? (dataTypes.length === 1 ? dataTypes[0] : dataTypes.join(', '))
    : (bucket.type || 'unknown');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-xl font-bold text-white">Bucket Preview</h2>
            <Tag intent="primary" large>
              {displayType}
            </Tag>
            <Tag className={getStatusColor(displayBucket.status)} minimal>
              {displayBucket.status}
            </Tag>
          </div>
          <code className="text-sm text-gray-500 font-mono">{bucket.id}</code>
        </div>
        <Button small icon="cross" minimal onClick={onClose} />
      </div>

      {/* Bucket Info Card */}
      {bucketDetail && (
        <div className="border border-gray-800 rounded-lg p-4 bg-gray-900/50">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Operations</div>
              <div className="text-lg font-semibold text-white">{displayBucket.operation_count || 0}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Priority</div>
              <div className="text-lg font-semibold text-white capitalize">{displayBucket.priority || 'normal'}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Source</div>
              <div className="text-sm text-white font-mono truncate">{displayBucket.source_script || 'unknown'}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Complexity Score</div>
              <div className="text-lg font-semibold text-white">{displayBucket.complexity_score || 0}</div>
            </div>
          </div>
        </div>
      )}

      {previewData?.operations && (
        <>
          <OperationTransformations
            operations={previewData.operations}
            totalOperations={previewData.total_operations}
          />
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-400">
              Showing <span className="font-semibold text-white">{previewData.operations.length}</span> of{' '}
              <span className="font-semibold text-white">{previewData.total_available}</span> operations
            </div>
            {previewData.has_more && (
              <Button
                size="small"
                intent="primary"
                icon="arrow-down"
                text="Load More"
                onClick={loadMoreOperations}
                loading={isLoadingMore}
                disabled={isLoadingMore}
              />
            )}
          </div>
        </>
      )}

      {actionError && (
        <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <Icon icon="error" size={16} className="text-red-400" />
            <span className="text-sm text-red-400">{actionError}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-800">
        {displayBucket.status === 'pending' && (
          <>
            <Button
              intent="danger"
              icon="cross"
              text="Cancel Bucket"
              onClick={handleCancel}
              loading={isCancelling}
              disabled={isRetrying}
            />
            <Button intent="success" icon="play" text="Process Now" disabled />
          </>
        )}
        {displayBucket.status === 'failed' && bucketDetail?.retry_info?.can_retry && (
          <Button
            intent="primary"
            icon="refresh"
            text="Retry Bucket"
            onClick={handleRetry}
            loading={isRetrying}
            disabled={isCancelling}
          />
        )}
        {displayBucket.status === 'failed' && bucketDetail?.retry_info && !bucketDetail.retry_info.can_retry && (
          <div className="text-xs text-gray-500">
            Max retries reached ({bucketDetail.retry_info.retry_count}/{bucketDetail.retry_info.max_retries})
          </div>
        )}
        <Button icon="refresh" text="Refresh Preview" onClick={refresh} minimal />
      </div>
    </div>
  );
}

