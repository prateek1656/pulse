import { Icon, Callout, Tag } from '@blueprintjs/core';

export default function ValidationIssues({ issues }) {
  if (!issues || issues.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
        <Icon icon="warning-sign" size={16} className="text-yellow-400" />
        Validation Issues
      </h3>
      {issues.map((issue, idx) => (
        <Callout
          key={idx}
          intent={issue.severity === 'error' ? 'danger' : 'warning'}
          icon={issue.severity === 'error' ? 'error' : 'warning-sign'}
          className="bp5-dark"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="font-semibold mb-1">{issue.message}</div>
              <div className="text-xs opacity-75">
                Found in {issue.count} operations (indices: {issue.sample_indices.join(', ')})
              </div>
            </div>
            <Tag minimal>{issue.count}</Tag>
          </div>
        </Callout>
      ))}
    </div>
  );
}

