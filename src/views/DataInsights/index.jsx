import { useState } from 'react'
import { Tab, Tabs, Icon, Spinner } from '@blueprintjs/core'
import {
  useDataQualityOverview,
  useDataInsights,
  useDuplicateSummary,
} from '../../hooks/useInsights'
import QualityOverview from './components/QualityOverview'
import InsightsDashboard from './components/InsightsDashboard'
import DuplicatesPanel from './components/DuplicatesPanel'
import IntegrityIssuesPanel from './components/IntegrityIssuesPanel'
import CompletenessPanel from './components/CompletenessPanel'
import TrendsPanel from './components/TrendsPanel'

export default function DataInsights() {
  const [selectedTab, setSelectedTab] = useState('overview')

  const { data: overviewData, isLoading: overviewLoading, error: overviewError } = useDataQualityOverview()
  const { data: insightsData, isLoading: insightsLoading, error: insightsError } = useDataInsights()
  const { data: duplicatesData, isLoading: duplicatesLoading } = useDuplicateSummary()

  const isLoading = overviewLoading || insightsLoading || duplicatesLoading
  const hasError = overviewError || insightsError

  return (
    <div className="w-full h-full flex flex-col bg-gray-950 overflow-hidden">
      {/* Header */}

      {/* Loading State */}
      {isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <Spinner size={50} />
        </div>
      )}

      {/* Error State */}
      {hasError && !isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Icon icon="error" size={48} className="text-red-blueprint mb-4" />
            <p className="text-gray-400">Failed to load data insights</p>
            <p className="text-sm text-gray-500 mt-2">{overviewError?.message || insightsError?.message}</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!isLoading && !hasError && (
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Tab Navigation */}
          <div className="border-b border-dark-5 bg-dark-3 px-4">
            <Tabs
              id="insights-tabs"
              selectedTabId={selectedTab}
              onChange={(newTabId) => setSelectedTab(newTabId)}
            >
              <Tab id="overview" title="Overview" />
              <Tab id="insights" title="Insights & Analytics" />
              <Tab id="duplicates" title="Duplicates" />
              <Tab id="integrity" title="Integrity Issues" />
              <Tab id="completeness" title="Completeness" />
              <Tab id="trends" title="Trends" />
            </Tabs>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-auto">
            {selectedTab === 'overview' && (
              <QualityOverview
                overviewData={overviewData}
                duplicatesData={duplicatesData}
                onNavigateToIntegrity={() => setSelectedTab('integrity')}
              />
            )}

            {selectedTab === 'insights' && (
              <InsightsDashboard insightsData={insightsData} />
            )}

            {selectedTab === 'duplicates' && (
              <DuplicatesPanel duplicatesData={duplicatesData} />
            )}

            {selectedTab === 'integrity' && (
              <IntegrityIssuesPanel overviewData={overviewData} />
            )}

            {selectedTab === 'completeness' && (
              <CompletenessPanel />
            )}

            {selectedTab === 'trends' && (
              <TrendsPanel />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
