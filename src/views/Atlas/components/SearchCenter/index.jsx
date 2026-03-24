import { useState, useEffect } from 'react';
import {
  Card,
  InputGroup,
  Button,
  Tag,
  Icon,
  Checkbox,
  HTMLTable,
  Spinner,
  Callout,
  HTMLSelect,
} from '@blueprintjs/core';
import atlasApi from '../../../../api/atlasApi';

/**
 * Search Center - Universal search across all data and audit logs
 */
export default function SearchCenter({ models, initialQuery, onSelectRecord }) {
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [searchMode, setSearchMode] = useState('global'); // global | audit
  const [selectedModels, setSelectedModels] = useState([]);
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [auditFilters, setAuditFilters] = useState({
    scripts: [],
    dateFrom: '',
    dateTo: '',
    action: '',
  });

  useEffect(() => {
    if (initialQuery) {
      handleSearch();
    }
  }, [initialQuery]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    try {
      if (searchMode === 'global') {
        const data = await atlasApi.searchGlobal(searchQuery, {
          models: selectedModels.length > 0 ? selectedModels : undefined,
        });
        setResults(data);
      } else {
        const data = await atlasApi.searchAudit({
          ...auditFilters,
          query: searchQuery,
          models: selectedModels.length > 0 ? selectedModels : undefined,
        });
        setResults(data);
      }
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleModel = (modelName) => {
    setSelectedModels((prev) =>
      prev.includes(modelName)
        ? prev.filter((m) => m !== modelName)
        : [...prev, modelName]
    );
  };

  return (
    <div className="h-full flex">
      {/* Search Sidebar */}
      <div className="w-80 border-r border-dark-5 bg-dark-3 overflow-y-auto">
        <div className="p-4 border-b border-dark-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
            Search Configuration
          </h3>

          {/* Search Mode */}
          <div className="mb-4">
            <label className="text-xs text-gray-500 uppercase mb-2 block">
              Search Mode
            </label>
            <HTMLSelect
              fill
              value={searchMode}
              onChange={(e) => setSearchMode(e.target.value)}
              options={[
                { label: 'Global Data Search', value: 'global' },
                { label: 'Audit Log Search', value: 'audit' },
              ]}
            />
          </div>

          {/* Model Filter */}
          <div className="mb-4">
            <label className="text-xs text-gray-500 uppercase mb-2 block">
              Filter by Models ({selectedModels.length} selected)
            </label>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {models.map((model) => (
                <Checkbox
                  key={model.name}
                  label={model.name}
                  checked={selectedModels.includes(model.name)}
                  onChange={() => toggleModel(model.name)}
                  className="text-sm"
                />
              ))}
            </div>
          </div>

          {/* Audit Filters */}
          {searchMode === 'audit' && (
            <>
              <Callout intent="primary" icon="filter" className="mb-4 text-xs">
                Additional filters for audit log search
              </Callout>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-500 uppercase mb-1 block">
                    Date From
                  </label>
                  <InputGroup
                    small
                    type="date"
                    value={auditFilters.dateFrom}
                    onChange={(e) =>
                      setAuditFilters({ ...auditFilters, dateFrom: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase mb-1 block">
                    Date To
                  </label>
                  <InputGroup
                    small
                    type="date"
                    value={auditFilters.dateTo}
                    onChange={(e) =>
                      setAuditFilters({ ...auditFilters, dateTo: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase mb-1 block">
                    Action Type
                  </label>
                  <HTMLSelect
                    small
                    fill
                    value={auditFilters.action}
                    onChange={(e) =>
                      setAuditFilters({ ...auditFilters, action: e.target.value })
                    }
                    options={[
                      { label: 'All', value: '' },
                      { label: 'Create', value: 'create' },
                      { label: 'Update', value: 'update' },
                      { label: 'Delete', value: 'delete' },
                    ]}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-4">
          <Button
            fill
            large
            intent="primary"
            icon="search"
            text="Search"
            onClick={handleSearch}
            disabled={!searchQuery.trim()}
          />
        </div>
      </div>

      {/* Search Results */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Search Input */}
        <div className="p-4 border-b border-dark-5 bg-dark-2">
          <InputGroup
            large
            leftIcon="search"
            placeholder={
              searchMode === 'global'
                ? 'Search across all models...'
                : 'Search audit logs...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            rightElement={
              searchQuery && (
                <Button icon="cross" minimal onClick={() => setSearchQuery('')} />
              )
            }
          />
        </div>

        {/* Results */}
        <div className="flex-1 overflow-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Spinner size={50} />
            </div>
          ) : !results ? (
            <Callout icon="search" className="mt-8">
              <h4 className="font-semibold mb-2">Ready to Search</h4>
              <p className="text-sm">
                Enter a search query and click Search to find data across all models
                or audit logs.
              </p>
            </Callout>
          ) : (
            <>
              {/* Results Header */}
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Search Results
                  </h3>
                  <p className="text-sm text-gray-400">
                    Found {results.total_results || results.count || 0} results
                  </p>
                </div>

                {results.results_by_model && (
                  <div className="flex items-center gap-2">
                    {Object.entries(results.results_by_model).map(
                      ([model, count]) => (
                        <Tag key={model} minimal>
                          {model}: {count}
                        </Tag>
                      )
                    )}
                  </div>
                )}
              </div>

              {/* Results List */}
              {searchMode === 'global' ? (
                <div className="space-y-3">
                  {results.results?.map((result, index) => (
                    <Card
                      key={index}
                      interactive
                      className="bg-dark-3 hover:bg-dark-4"
                      onClick={() =>
                        onSelectRecord?.(result.model, result.id || result.record?.id)
                      }
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Tag minimal intent="primary">
                              {result.model}
                            </Tag>
                            <span className="font-mono text-xs text-gray-400">
                              #{result.id}
                            </span>
                            {result.score && (
                              <Tag minimal>
                                Match: {(result.score * 100).toFixed(0)}%
                              </Tag>
                            )}
                          </div>

                          <div className="text-sm mb-2">
                            {result.match_fields?.map((field) => (
                              <Tag key={field} minimal small className="mr-1">
                                {field}
                              </Tag>
                            ))}
                          </div>

                          <pre className="text-xs bg-dark-4 p-2 rounded overflow-x-auto">
                            {JSON.stringify(result.record, null, 2).substring(0, 200)}
                            ...
                          </pre>
                        </div>

                        <Button small minimal icon="arrow-right" />
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="bg-dark-3">
                  <HTMLTable striped interactive className="w-full">
                    <thead>
                      <tr>
                        <th>Timestamp</th>
                        <th>Model</th>
                        <th>Object</th>
                        <th>Action</th>
                        <th>Changes</th>
                        <th>Context</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.results?.map((log) => (
                        <tr key={log.id}>
                          <td className="text-xs">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td>
                            <Tag minimal>{log.model}</Tag>
                          </td>
                          <td className="text-xs">{log.object_repr}</td>
                          <td>
                            <Tag minimal intent="primary">
                              {log.action}
                            </Tag>
                          </td>
                          <td className="text-xs">
                            {log.changes &&
                              Object.keys(log.changes).join(', ')}
                          </td>
                          <td className="text-xs">
                            {log.context?.source_script || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </HTMLTable>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
