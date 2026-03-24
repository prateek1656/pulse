import { Icon } from '@blueprintjs/core';

export default function PerformanceEstimate({ estimate }) {
  // Safe defaults
  if (!estimate) {
    return null;
  }

  const {
    estimated_duration_seconds = 0,
    estimated_db_queries = 0,
    estimated_memory_mb = 0,
  } = estimate;

  return (
    <div className="border border-gray-800 bg-gray-900/30 rounded-lg p-5">
      <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
        <Icon icon="dashboard" size={16} className="text-blue-400" />
        Performance Estimate
      </h3>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <div className="text-xs text-gray-400 mb-1">Duration</div>
          <div className="text-lg font-semibold text-white">{estimated_duration_seconds}s</div>
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">DB Queries</div>
          <div className="text-lg font-semibold text-white">{estimated_db_queries.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">Memory</div>
          <div className="text-lg font-semibold text-white">{estimated_memory_mb}MB</div>
        </div>
      </div>
    </div>
  );
}

