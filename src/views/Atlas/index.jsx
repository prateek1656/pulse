import { useState } from 'react';
import {
  Tab,
  Tabs,
  Icon,
  Spinner,
  InputGroup,
  Button,
  Divider,
} from '@blueprintjs/core';
import { useModels, useHealthOverview } from '../../hooks/useAtlas';
import ModelExplorer from './components/ModelExplorer';
import TimeTravelViewer from './components/TimeTravelViewer';
import DiffViewer from './components/DiffViewer';
import SearchCenter from './components/SearchCenter';
import RollbackPanel from './components/RollbackPanel';
import HealthObservatory from './components/HealthObservatory';
import AuditExplorer from './components/AuditExplorer';
import ScriptAnalytics from './components/ScriptAnalytics';

/**
 * ATLAS - Advanced Time-travel Logging & Audit System
 *
 * Palantir + Git style interface for healthcare data exploration
 */
export default function Atlas() {
  const [selectedTab, setSelectedTab] = useState('explorer');
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedModel, setSelectedModel] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Use TanStack Query hooks for caching
  const { data: modelsData, isLoading: modelsLoading } = useModels();
  const { data: healthData, isLoading: healthLoading } = useHealthOverview();

  const models = modelsData?.models || [];
  const isLoading = modelsLoading || healthLoading;

  const handleGlobalSearch = async (e) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      setSelectedTab('search');
    }
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-950">
        <div className="text-center">
          <Spinner size={60} />
          <p className="text-gray-400 mt-4">Initializing ATLAS...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-gray-950 overflow-hidden">
      {/* ATLAS Command Bar */}
      <div className="bg-dark-2 border-b border-dark-5 px-6 py-4">
        <div className="flex items-center gap-4">
          {/* ATLAS Logo */}
          <div className="flex items-center gap-3">
            <Icon icon="globe-network" size={24} className="text-blue-blueprint" />
            <div>
              <h1 className="text-xl font-bold text-white">ATLAS</h1>
              <p className="text-xs text-gray-500">
                Advanced Time-travel Logging & Audit System
              </p>
            </div>
          </div>

          <Divider className="h-8" />

          {/* Global Search */}
          <form onSubmit={handleGlobalSearch} className="flex-1 max-w-2xl">
            <InputGroup
              large
              leftIcon="search"
              placeholder="Search across all models, audit logs, and history..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              rightElement={
                <Button
                  icon="arrow-right"
                  minimal
                  onClick={handleGlobalSearch}
                />
              }
              className="bg-dark-3 border-dark-5"
            />
          </form>

          {/* Health Indicator */}
          {healthData && (
            <div className="flex items-center gap-2 px-4 py-2 bg-dark-3 rounded-lg border border-dark-5">
              <Icon
                icon="heart"
                size={16}
                className={
                  healthData.overall_health >= 90
                    ? 'text-green-blueprint'
                    : healthData.overall_health >= 70
                    ? 'text-orange-blueprint'
                    : 'text-red-blueprint'
                }
              />
              <div className="text-right">
                <div className="text-xs text-gray-500">System Health</div>
                <div className="text-sm font-semibold text-white">
                  {healthData.overall_health?.toFixed(1)}%
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-xs text-gray-500">Models</div>
              <div className="text-lg font-bold text-blue-blueprint">
                {models.length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-gray-500">Total Records</div>
              <div className="text-lg font-bold text-white">
                {models
                  .reduce((sum, m) => sum + (m.total_records || 0), 0)
                  .toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Tab Navigation */}
        <div className="border-b border-dark-5 bg-dark-3 px-4">
          <Tabs
            id="atlas-tabs"
            selectedTabId={selectedTab}
            onChange={(newTabId) => setSelectedTab(newTabId)}
            large
          >
            <Tab
              id="explorer"
              title={
                <div className="flex items-center gap-2">
                  <Icon icon="database" size={14} />
                  Model Explorer
                </div>
              }
            />
            <Tab
              id="timetravel"
              title={
                <div className="flex items-center gap-2">
                  <Icon icon="history" size={14} />
                  Time Travel
                </div>
              }
              disabled={!selectedRecord}
            />
            <Tab
              id="diff"
              title={
                <div className="flex items-center gap-2">
                  <Icon icon="git-commit" size={14} />
                  Diff Viewer
                </div>
              }
              disabled={!selectedRecord}
            />
            <Tab
              id="search"
              title={
                <div className="flex items-center gap-2">
                  <Icon icon="search" size={14} />
                  Search Center
                </div>
              }
            />
            <Tab
              id="rollback"
              title={
                <div className="flex items-center gap-2">
                  <Icon icon="undo" size={14} />
                  Rollback Control
                </div>
              }
            />
            <Tab
              id="health"
              title={
                <div className="flex items-center gap-2">
                  <Icon icon="chart" size={14} />
                  Health Observatory
                </div>
              }
            />
            <Tab
              id="audit"
              title={
                <div className="flex items-center gap-2">
                  <Icon icon="eye-open" size={14} />
                  Audit Explorer
                </div>
              }
            />
            <Tab
              id="scripts"
              title={
                <div className="flex items-center gap-2">
                  <Icon icon="code" size={14} />
                  Script Analytics
                </div>
              }
            />
          </Tabs>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-auto">
          {selectedTab === 'explorer' && (
            <ModelExplorer
              models={models}
              onSelectModel={setSelectedModel}
              onSelectRecord={(modelName, recordId) => {
                console.log('Record selected:', modelName, recordId);
                setSelectedModel(modelName);
                setSelectedRecord({ id: recordId });
                setSelectedTab('timetravel');
              }}
            />
          )}

          {selectedTab === 'timetravel' && selectedRecord && (
            <>
              {console.log('Atlas rendering TimeTravelViewer with:', { selectedModel, selectedRecord })}
              <TimeTravelViewer
                model={selectedModel}
                record={selectedRecord}
                onViewDiff={() => setSelectedTab('diff')}
              />
            </>
          )}

          {selectedTab === 'diff' && selectedRecord && (
            <DiffViewer model={selectedModel} record={selectedRecord} />
          )}

          {selectedTab === 'search' && (
            <SearchCenter
              models={models}
              initialQuery={globalSearch}
              onSelectRecord={(modelName, recordId) => {
                setSelectedModel(modelName);
                setSelectedRecord({ id: recordId });
                setSelectedTab('timetravel');
              }}
            />
          )}

          {selectedTab === 'rollback' && (
            <RollbackPanel models={models} />
          )}

          {selectedTab === 'health' && (
            <HealthObservatory models={models} healthData={healthData} />
          )}

          {selectedTab === 'audit' && (
            <AuditExplorer
              models={models}
              onSelectRecord={(modelName, recordId) => {
                setSelectedModel(modelName);
                setSelectedRecord({ id: recordId });
                setSelectedTab('timetravel');
              }}
            />
          )}

          {selectedTab === 'scripts' && <ScriptAnalytics models={models} />}
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-dark-2 border-t border-dark-5 px-6 py-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-4 text-gray-500">
          <span>
            {selectedModel && (
              <>
                <Icon icon="database" size={12} className="mr-1" />
                {selectedModel}
              </>
            )}
          </span>
          {selectedRecord && (
            <>
              <span>→</span>
              <span>
                <Icon icon="document" size={12} className="mr-1" />
                Record #{selectedRecord.id}
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-4 text-gray-500">
          <span>ATLAS v1.0.0</span>
          <span>•</span>
          <span>Pulse Admin API</span>
        </div>
      </div>
    </div>
  );
}
