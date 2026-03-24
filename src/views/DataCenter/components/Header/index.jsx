import { Icon, Button, Divider } from '@blueprintjs/core';

export default function Header({ stats, onRefresh }) {
  return (
    <div className="border-b border-gray-800 bg-gray-900/50 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            <Icon icon="database" size={18} className="text-blue-400" />
            DATA CENTER
          </h1>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-gray-400">{stats.total}</span>
            </div>
            <Divider />
            <div className="flex items-center gap-1.5">
              <Icon icon="dashboard" size={12} className="text-blue-400" />
              <span className="text-blue-400 font-mono">{stats.operations_per_sec}</span>
              <span className="text-gray-500">ops/s</span>
            </div>
            <Divider />
            <div className="flex items-center gap-3">
              <span className="text-yellow-400">{stats.pending}</span>
              <span className="text-blue-400">{stats.processing}</span>
              <span className="text-green-400">{stats.completed}</span>
              <span className="text-red-400">{stats.failed}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button small minimal icon="refresh" onClick={onRefresh} />
          <Button small minimal icon="download" text="Export" />
        </div>
      </div>
    </div>
  );
}

