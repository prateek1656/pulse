import { useState, useMemo } from 'react'
import Header from './components/Header'
import FilterBar from './components/FilterBar'
import LogStream from './components/LogStream'
import LogDetail from './components/LogDetail'
import { useDetailedLogs } from '../../hooks/useLogs'
import { buildQueryFilters } from '../../utils/logHelpers'

export default function Logs() {
	const [filters, setFilters] = useState({ page_size: 100, sort: '-timestamp'})
	const [selectedLogId, setSelectedLogId] = useState(null)
	const [isPaused, setIsPaused] = useState(true)

	// Build API filters from UI state
	const apiFilters = useMemo(() => buildQueryFilters(filters), [filters])

	// Fetch logs based on filters
	const {
		logs,
		isLoading: logsLoading,
		refetch: refetchLogs,
		loadMore: loadMoreLogs,
		hasMore: hasMoreLogs,
		pagination: paginationLogs
	} = useDetailedLogs({
		...apiFilters,
		refetchInterval: isPaused ? 0 : 5000, // Auto-refresh every 5s when not paused
	})
	

	const handlePresetClick = (presetFilters) => {
		setFilters({ ...filters, ...presetFilters })
	}

	const handleViewContext = (logId) => {
		// TODO: Could fetch surrounding logs with time range around this log
		console.log('View context for', logId)
	}

	const handleRefresh = () => {
		refetchLogs()
	}

	return (
		<div className="flex flex-col h-full relative">
			{/* Header */}
			{/* <Header
				stats={stats}
				onRefresh={handleRefresh}
				isLoading={logsLoading}
				onExport={handleExport}
				isExporting={exportMutation.isPending}
			/> */}

			{/* Filter Bar */}
			<FilterBar
				filters={filters}
				onFiltersChange={setFilters}
				onPresetClick={handlePresetClick}
				onRefresh={handleRefresh}
				isLoading={logsLoading}
			/>

			{/* Main Content: Stats Panel + Log Stream */}
			<div className="flex-1 flex overflow-hidden">
				<div className="flex-1 flex flex-col overflow-hidden h-[calc(100vh-150px)]">
					{/* Log Stream - Fixed Height Terminal with scrolling */}
					<div
						className="transition-all duration-300 ease-in-out overflow-hidden shrink-0"
						style={{
							height: selectedLogId ? '60%' : '100%'
						}}
					>
						<LogStream
							logs={logs}
							selectedLogId={selectedLogId}
							onLogClick={setSelectedLogId}
							isPaused={isPaused}
							onTogglePause={() => setIsPaused(!isPaused)}
							isLoading={logsLoading}
							onLoadMore={loadMoreLogs}
							hasMore={hasMoreLogs}
							pagination={paginationLogs}
						/>
					</div>

				{/* Log Detail Panel - Bottom Drawer */}
				{selectedLogId && (
					<div
						className="border-t-2 border-blue-500 shadow-2xl overflow-hidden shrink-0"
						style={{ height: '40%' }}
					>
						<LogDetail
							key={selectedLogId}
							logId={selectedLogId}
							onClose={() => setSelectedLogId(null)}
							onViewContext={() => handleViewContext(selectedLogId)}
						/>
					</div>
				)}
				</div>
			</div>
		</div>
	)
}
