import { Icon } from '@blueprintjs/core';
import OperationCard from './OperationCard';

export default function OperationTransformations({ operations, totalOperations }) {
  // Safe defaults
  const safeOperations = Array.isArray(operations) ? operations : [];
  const safeTotal = totalOperations || 0;

  if (safeOperations.length === 0) {
    return null;
  }

  return (
    <div className="border border-gray-800 bg-gray-900/30 rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
          <Icon icon="git-commit" size={16} className="text-blue-400" />
          Operation Transformations ({safeOperations.length} of {safeTotal})
        </h3>
      </div>
      <div className="space-y-4">
        {safeOperations.map((op, idx) => (
          <OperationCard key={idx} operation={op} />
        ))}
      </div>
    </div>
  );
}

