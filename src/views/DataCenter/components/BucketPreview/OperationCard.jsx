import { Icon, Tag } from '@blueprintjs/core';
import { getOperationColor, getOperationIcon } from '../../constants';

export default function OperationCard({ operation }) {
  // Safe defaults
  if (!operation) {
    return null;
  }

  const {
    index = 0,
    target_entity = 'unknown',
    record_id = null,
    current_state = null,
    new_state = {},
    action = 'UNKNOWN',
  } = operation;

  // Calculate changed fields by comparing current and new state
  const changed_fields = [];
  if (current_state && new_state) {
    Object.keys(new_state).forEach((key) => {
      if (current_state[key] !== new_state[key]) {
        changed_fields.push(key);
      }
    });
  }

  // console.log(operation);

  return (
    <div className="border border-gray-800 bg-gray-900/50 rounded-lg overflow-scroll">
      <div className="px-4 py-2 bg-gray-900/70 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Tag minimal small>
            #{index}
          </Tag>
          <span className="text-xs text-gray-400">{target_entity}</span>
        </div>
        {record_id && (
          <code className="text-xs text-gray-500 font-mono">ID: {record_id}</code>
        )}
      </div>

      <div className="p-4">
        {changed_fields && changed_fields.length > 0 && (
          <div className="mb-3 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded">
            <div className="flex items-center gap-2 text-xs text-yellow-400 flex-wrap">
              <Icon icon="changes" size={12} />
              <span className="font-semibold">Modified fields:</span>
              {changed_fields.map((field) => (
                <Tag key={field} minimal small className="bg-yellow-500/20">
                  {field}
                </Tag>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex gap-4 items-start">
          <div className="flex-1 border border-gray-800 rounded bg-gray-950/50 p-3 max-w-[900px]">
            <div className="text-xs text-gray-400 mb-2 uppercase font-semibold">Current State</div>
            {current_state ? (
              <div className="bg-gray-950 border border-gray-800 rounded p-2 max-h-[600px] overflow-x-auto overflow-y-auto">
                <pre className="text-xs text-gray-300 font-mono text-left">
                  {JSON.stringify(current_state, null, 2)}
                </pre>
              </div>
            ) : (
              <div className="flex items-center justify-center h-20 text-gray-600">
                <div className="text-center">
                  <Icon icon="database" size={20} className="mb-1 opacity-30" />
                  <div className="text-xs">No existing record</div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center justify-center pt-8 shrink-0">
            <div className={`border rounded-lg px-4 py-2 ${getOperationColor(action)} bg-gray-900`}>
              <Icon icon={getOperationIcon(action)} size={16} className="mb-1" />
              <div className="text-xs font-bold uppercase">{action}</div>
            </div>
            <Icon icon="arrow-right" size={16} className="text-gray-600 mt-2" />
          </div>

          <div className="flex-1 border border-gray-800 rounded bg-gray-950/50 p-3 max-w-[900px]">
            <div className="text-xs text-gray-400 mb-2 uppercase font-semibold">New State</div>
            <div className="bg-gray-950 border border-gray-800 rounded p-2 max-h-[600px] overflow-x-auto overflow-y-auto">
              <pre className="text-xs text-gray-300 font-mono text-left">
                {JSON.stringify(new_state, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

