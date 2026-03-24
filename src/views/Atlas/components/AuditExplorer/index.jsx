import { useState } from 'react';
import {
  Card,
  Button,
  HTMLSelect,
  InputGroup,
  Tag,
  Icon,
  HTMLTable,
  Spinner,
  Callout,
  Checkbox,
  FormGroup,
} from '@blueprintjs/core';
import atlasApi from '../../../../api/atlasApi';

/**
 * Audit Explorer - Deep dive into audit logs
 */
export default function AuditExplorer({ models, onSelectRecord }) {
  const [filters, setFilters] = useState({
    models: [],
    scripts: [],
    operations: [],
    dateFrom: '',
    dateTo: '',
    action: '',
    fieldChanged: '',
  });
  const [auditLogs, setAuditLogs] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModels, setSelectedModels] = useState([]);

  const handleSearch = async () => {
    setIsLoading(true);
    try {
      const data = await atlasApi.searchAudit({
        models: selectedModels.length > 0 ? selectedModels : undefined,
        scripts: filters.scripts.length > 0 ? filters.scripts : undefined,
        operations: filters.operations.length > 0 ? filters.operations : undefined,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        action: filters.action,
        fieldChanged: filters.fieldChanged,
      });
      setAuditLogs(data);
    } catch (error) {
      console.error('Audit search failed:', error);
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

  const getActionColor = (action) => {
    switch (action?.toLowerCase()) {
      case 'create':
        return 'success';
      case 'update':
        return 'primary';
      case 'delete':
        return 'danger';
      default:
        return 'none';
    }
  };

  return (
    <div className="h-full flex">
      {/* Filter Sidebar */}
      <div className="w-80 border-r border-dark-5 bg-dark-3 overflow-y-auto">
        <div className="p-4 border-b border-dark-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
            Audit Filters
          </h3>

          {/* Model Filter */}
          <FormGroup label="Models">
            <div className="space-y-1 max-h-48 overflow-y-auto bg-dark-4 p-2 rounded">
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
          </FormGroup>

          {/* Date Filters */}
          <FormGroup label="Date Range" className="mt-4">
            <InputGroup
              small
              type="date"
              placeholder="From"
              value={filters.dateFrom}
              onChange={(e) =>
                setFilters({ ...filters, dateFrom: e.target.value })
              }
              className="mb-2"
            />
            <InputGroup
              small
              type="date"
              placeholder="To"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
            />
          </FormGroup>

          {/* Action Filter */}
          <FormGroup label="Action Type" className="mt-4">
            <HTMLSelect
              small
              fill
              value={filters.action}
              onChange={(e) =>
                setFilters({ ...filters, action: e.target.value })
              }
              options={[
                { label: 'All Actions', value: '' },
                { label: 'Create', value: 'create' },
                { label: 'Update', value: 'update' },
                { label: 'Delete', value: 'delete' },
              ]}
            />
          </FormGroup>

          {/* Field Changed Filter */}
          <FormGroup label="Field Changed" className="mt-4">
            <InputGroup
              small
              placeholder="e.g., years_experience"
              value={filters.fieldChanged}
              onChange={(e) =>
                setFilters({ ...filters, fieldChanged: e.target.value })
              }
            />
          </FormGroup>

          {/* Script Filter */}
          <FormGroup label="Script Name" className="mt-4">
            <InputGroup
              small
              placeholder="e.g., practo_scraper"
              value={filters.scripts[0] || ''}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  scripts: e.target.value ? [e.target.value] : [],
                })
              }
            />
          </FormGroup>
        </div>

        <div className="p-4">
          <Button
            fill
            large
            intent="primary"
            icon="search"
            text="Search Audit Logs"
            onClick={handleSearch}
          />
        </div>
      </div>

      {/* Audit Logs View */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-dark-5 bg-dark-2">
          <h2 className="text-xl font-bold text-white mb-2">
            <Icon icon="eye-open" size={20} className="mr-2" />
            Audit Trail Explorer
          </h2>
          <p className="text-sm text-gray-400">
            Track every change with complete audit trail
          </p>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Spinner size={50} />
            </div>
          ) : !auditLogs ? (
            <Callout icon="info-sign" className="mt-8">
              <h4 className="font-semibold mb-2">Ready to Explore</h4>
              <p className="text-sm">
                Configure filters and click "Search Audit Logs" to explore the complete
                audit trail of your data.
              </p>
            </Callout>
          ) : (
            <>
              {/* Results Header */}
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-white">
                  Audit Log Results
                </h3>
                <p className="text-sm text-gray-400">
                  Found {auditLogs.count || 0} audit entries
                </p>
              </div>

              {/* Audit Logs Table */}
              {auditLogs.results && auditLogs.results.length > 0 ? (
                <Card className="bg-dark-3">
                  <div className="overflow-x-auto">
                    <HTMLTable striped interactive className="w-full">
                      <thead>
                        <tr>
                          <th>Timestamp</th>
                          <th>Model</th>
                          <th>Object</th>
                          <th>Action</th>
                          <th>Changes</th>
                          <th>Script/User</th>
                          <th>Operation</th>
                          <th>Bucket</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auditLogs.results.map((log) => (
                          <tr key={log.id}>
                            <td className="text-xs whitespace-nowrap">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td>
                              <Tag minimal>{log.model}</Tag>
                            </td>
                            <td className="text-xs max-w-xs truncate">
                              {log.object_repr}
                            </td>
                            <td>
                              <Tag minimal intent={getActionColor(log.action)}>
                                {log.action}
                              </Tag>
                            </td>
                            <td className="text-xs">
                              {log.changes ? (
                                <div className="space-y-1">
                                  {Object.entries(log.changes).map(
                                    ([field, values]) => (
                                      <div key={field} className="flex items-center gap-2">
                                        <span className="font-mono text-blue-blueprint">
                                          {field}
                                        </span>
                                        <Icon icon="arrow-right" size={10} />
                                        <span className="text-red-blueprint font-mono">
                                          {Array.isArray(values) && values[0]}
                                        </span>
                                        <Icon icon="arrow-right" size={10} />
                                        <span className="text-green-blueprint font-mono">
                                          {Array.isArray(values) && values[1]}
                                        </span>
                                      </div>
                                    )
                                  )}
                                </div>
                              ) : (
                                <span className="text-gray-500">-</span>
                              )}
                            </td>
                            <td className="text-xs">
                              {log.context?.source_script || log.actor || '-'}
                            </td>
                            <td className="text-xs">
                              {log.context?.operation_type || '-'}
                            </td>
                            <td className="text-xs font-mono">
                              {log.context?.bucket_id?.substring(0, 8) || '-'}
                            </td>
                            <td>
                              <Button
                                small
                                minimal
                                icon="eye-open"
                                text="View Record"
                                onClick={() =>
                                  onSelectRecord?.(log.model, log.object_id)
                                }
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </HTMLTable>
                  </div>
                </Card>
              ) : (
                <Callout intent="warning" icon="search">
                  No audit logs found matching your filters
                </Callout>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
