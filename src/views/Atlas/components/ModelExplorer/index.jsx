import { useState } from 'react';
import {
  Card,
  InputGroup,
  Button,
  Tag,
  Icon,
  HTMLTable,
  Spinner,
  NonIdealState,
} from '@blueprintjs/core';
import { useRecords } from '../../../../hooks/useAtlas';

/**
 * Model Explorer - Browse all healthcare models and their data
 */
export default function ModelExplorer({ models, onSelectModel, onSelectRecord }) {
  const [selectedModel, setSelectedModel] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Use TanStack Query hook for caching
  const { data, isLoading, refetch } = useRecords(
    selectedModel?.name,
    {
      page: currentPage,
      pageSize: 50,
      search: searchQuery,
      includeHistory: true,
    }
  );

  const records = data?.results || [];
  const totalRecords = data?.count || 0;

  const handleModelSelect = (model) => {
    setSelectedModel(model);
    setCurrentPage(1);
    setSearchQuery('');
    onSelectModel?.(model.name);
  };

  const getFirstTwoFields = (record) => {
    // Remove internal fields that start with _
    const cleanRecord = Object.entries(record).filter(
      ([key]) => !key.startsWith('_')
    );
    return cleanRecord.slice(0, 2);
  };

  const getRecordId = (record) => {
    // Try common ID field patterns
    if (record.id !== undefined) return record.id;
    if (record.doctor_id !== undefined) return record.doctor_id;
    if (record.hospital_id !== undefined) return record.hospital_id;

    // Try model-specific pattern: {model_name}_id
    const modelLower = selectedModel?.name?.toLowerCase();
    if (modelLower && record[`${modelLower}_id`] !== undefined) {
      return record[`${modelLower}_id`];
    }

    // Fallback: use first non-underscore field that ends with _id
    const idField = Object.keys(record).find(key =>
      key.endsWith('_id') && !key.startsWith('_')
    );
    if (idField) return record[idField];

    // Last resort: use first field value
    return getFirstTwoFields(record)[0]?.[1];
  };

  const getDataQualityColor = (score) => {
    if (score >= 90) return 'success';
    if (score >= 70) return 'warning';
    return 'danger';
  };

  return (
    <div className="h-full flex">
      {/* Model List Sidebar */}
      <div className="w-80 border-r border-dark-5 bg-dark-3 overflow-y-auto">
        <div className="p-4 border-b border-dark-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
            Healthcare Models
          </h3>
        </div>

        <div className="p-2 space-y-1">
          {models.map((model) => (
            <button
              key={model.name}
              onClick={() => handleModelSelect(model)}
              className={`
                w-full text-left p-3 rounded-lg transition-all
                ${
                  selectedModel?.name === model.name
                    ? 'bg-blue-blueprint/20 border border-blue-blueprint/50'
                    : 'bg-dark-4 hover:bg-dark-5 border border-transparent'
                }
              `}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-semibold text-white">{model.name}</h4>
                  <p className="text-xs text-gray-500">{model.app}</p>
                </div>
                {model.recent_changes > 0 && (
                  <Tag minimal intent="primary" small>
                    {model.recent_changes} changes
                  </Tag>
                )}
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="text-gray-400">
                  <Icon icon="database" size={10} className="mr-1" />
                  {model.total_records?.toLocaleString() || 0}
                </span>
                {model.data_quality_score && (
                  <span className="text-gray-400">
                    <Icon icon="chart" size={10} className="mr-1" />
                    {model.data_quality_score.toFixed(1)}%
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 mt-2">
                {model.has_history && (
                  <Tag minimal small>
                    <Icon icon="history" size={10} className="mr-1" />
                    History
                  </Tag>
                )}
                {model.has_audit && (
                  <Tag minimal small>
                    <Icon icon="eye-open" size={10} className="mr-1" />
                    Audit
                  </Tag>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Records View */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {!selectedModel ? (
          <NonIdealState
            icon="database"
            title="Select a Model"
            description="Choose a model from the left to explore its data"
            className="h-full"
          />
        ) : (
          <>
            {/* Header */}
            <div className="p-4 border-b border-dark-5 bg-dark-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {selectedModel.name}
                  </h2>
                  <p className="text-sm text-gray-400">
                    {totalRecords.toLocaleString()} total records
                  </p>
                </div>
                <Tag
                  large
                  intent={getDataQualityColor(selectedModel.data_quality_score)}
                >
                  Quality: {selectedModel.data_quality_score?.toFixed(1)}%
                </Tag>
              </div>

              {/* Search */}
              <div className="flex items-center gap-2">
                <InputGroup
                  leftIcon="search"
                  placeholder={`Search ${selectedModel.name}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  rightElement={
                    searchQuery && (
                      <Button
                        icon="cross"
                        minimal
                        onClick={() => setSearchQuery('')}
                      />
                    )
                  }
                  className="flex-1"
                />
                <Button
                  icon="refresh"
                  text="Refresh"
                  onClick={() => refetch()}
                />
              </div>
            </div>

            {/* Records Table */}
            <div className="flex-1 overflow-auto p-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <Spinner />
                </div>
              ) : records.length === 0 ? (
                <NonIdealState
                  icon="search"
                  title="No Records Found"
                  description="Try adjusting your search or filters"
                />
              ) : (
                <Card className="bg-dark-3">
                  <HTMLTable
                    striped
                    interactive
                    className="w-full"
                  >
                    <thead>
                      <tr>
                        <th>Field 1</th>
                        <th>Field 2</th>
                        <th>History</th>
                        <th>Quality</th>
                        <th>Last Modified</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((record) => {
                        const firstTwoFields = getFirstTwoFields(record);
                        const recordId = getRecordId(record);
                        const handleRowClick = (e) => {
                          console.log('Row clicked! Record:', record);
                          console.log('Record ID:', recordId);
                          onSelectRecord?.(selectedModel.name, recordId);
                        };
                        return (
                          <tr
                            key={recordId}
                            onClick={handleRowClick}
                            className="cursor-pointer hover:bg-dark-4"
                          >
                            {/* First Field */}
                            <td>
                              {firstTwoFields[0] && (
                                <div>
                                  <div className="text-xs text-gray-500">
                                    {firstTwoFields[0][0]}
                                  </div>
                                  <div className="font-semibold">
                                    {String(firstTwoFields[0][1])}
                                  </div>
                                </div>
                              )}
                            </td>
                            {/* Second Field */}
                            <td>
                              {firstTwoFields[1] && (
                                <div>
                                  <div className="text-xs text-gray-500">
                                    {firstTwoFields[1][0]}
                                  </div>
                                  <div className="font-semibold">
                                    {String(firstTwoFields[1][1])}
                                  </div>
                                </div>
                              )}
                            </td>
                            {/* History */}
                            <td>
                              {record._history && (
                                <div className="flex items-center gap-2">
                                  <Icon icon="history" size={12} />
                                  <span className="text-xs">
                                    {record._history.version_count} versions
                                  </span>
                                </div>
                              )}
                            </td>
                            {/* Quality */}
                            <td>
                              {record._meta?.data_quality_score && (
                                <Tag
                                  minimal
                                  intent={getDataQualityColor(
                                    record._meta.data_quality_score
                                  )}
                                >
                                  {record._meta.data_quality_score.toFixed(1)}%
                                </Tag>
                              )}
                            </td>
                            {/* Last Modified */}
                            <td className="text-xs text-gray-400">
                              {record.updated_at
                                ? new Date(record.updated_at).toLocaleString()
                                : '-'}
                            </td>
                            {/* Actions */}
                            <td>
                              <Button
                                small
                                minimal
                                icon="arrow-right"
                                text="View History"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </HTMLTable>
                </Card>
              )}

              {/* Pagination */}
              {!isLoading && records.length > 0 && (
                <div className="flex items-center justify-between mt-4">
                  <span className="text-sm text-gray-400">
                    Showing {(currentPage - 1) * 50 + 1} -{' '}
                    {Math.min(currentPage * 50, totalRecords)} of{' '}
                    {totalRecords.toLocaleString()} records
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      small
                      icon="chevron-left"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                    />
                    <span className="text-sm text-gray-400">
                      Page {currentPage}
                    </span>
                    <Button
                      small
                      icon="chevron-right"
                      disabled={currentPage * 50 >= totalRecords}
                      onClick={() => setCurrentPage(currentPage + 1)}
                    />
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
