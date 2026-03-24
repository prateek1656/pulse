import { Icon, Button, Divider } from '@blueprintjs/core';

export default function Header({ stats, onRefresh, isLoading, onExport, isExporting }) {
  // Calculate logs per second (assuming stats includes this or we can derive it)
  const logsPerSec = stats?.logs_per_sec || 0;
  
  // Get log counts by level
  const errorCount = stats?.by_level?.ERROR || 0;
  const warningCount = stats?.by_level?.WARNING || 0;
  const infoCount = stats?.by_level?.INFO || 0;
  const debugCount = stats?.by_level?.DEBUG || 0;
  
  return (
    <div className="border-b border-gray-800 bg-gray-900/50 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            <Icon icon="console" size={18} className="text-blue-400" />
            LOGS
          </h1>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-gray-400">{stats?.total || 0}</span>
            </div>
            <Divider />
            <div className="flex items-center gap-1.5">
              <Icon icon="dashboard" size={12} className="text-blue-400" />
              <span className="text-blue-400 font-mono">{logsPerSec}</span>
              <span className="text-gray-500">logs/s</span>
            </div>
            <Divider />
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Icon icon="error" size={10} className="text-red-400" />
                <span className="text-red-400">{errorCount}</span>
              </div>
              <div className="flex items-center gap-1">
                <Icon icon="warning-sign" size={10} className="text-yellow-400" />
                <span className="text-yellow-400">{warningCount}</span>
              </div>
              <div className="flex items-center gap-1">
                <Icon icon="info-sign" size={10} className="text-blue-400" />
                <span className="text-blue-400">{infoCount}</span>
              </div>
              <div className="flex items-center gap-1">
                <Icon icon="code" size={10} className="text-gray-400" />
                <span className="text-gray-400">{debugCount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            small 
            minimal 
            icon="refresh" 
            onClick={onRefresh}
            loading={isLoading}
          />
          <Button 
            small 
            minimal 
            icon="download" 
            text="Export" 
            onClick={onExport}
            loading={isExporting}
          />
        </div>
      </div>
    </div>
  );
}


