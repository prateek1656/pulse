import { useState, useEffect, useRef } from 'react'
import { Icon, Button, Spinner, NonIdealState, Checkbox } from '@blueprintjs/core'
import LogEntry from './LogEntry'

export default function LogStream({ logs, selectedLogId, onLogClick, isPaused, onTogglePause, isLoading, onLoadMore, hasMore, pagination }) {

	const streamRef = useRef(null)
	const [autoScroll, setAutoScroll] = useState(false)

	useEffect(() => {
		if (autoScroll && streamRef.current && !isPaused) {
			streamRef.current.scrollTop = streamRef.current.scrollHeight
		}
	}, [logs, autoScroll, isPaused])
	
	console.log(isLoading);
	console.log(logs.length);

	return (
		<div className="h-full flex flex-col bg-black">
			{/* Stream Controls */}
			<div className="bg-gray-900 border-b border-gray-800 px-4 py-2 flex items-center justify-between shrink-0">
				<div className="flex items-center gap-3">
					<div className="flex items-center gap-2">
						<div className={`w-2 h-2 rounded-full ${isPaused ? 'bg-gray-600' : 'bg-green-500 animate-pulse'}`} />
						<span className="text-xs font-medium text-gray-300 uppercase tracking-wider">
							{isPaused ? 'PAUSED' : 'LIVE'}
						</span>
					</div>
					<div className="text-xs text-gray-500 font-mono">
						{logs.length} logs
					</div>
				</div>

				<div className="flex items-center gap-2">
					<Checkbox
						checked={autoScroll}
						onChange={(e) => setAutoScroll(e.target.checked)}
						label="Auto-scroll"
						className="mb-0 text-xs text-gray-400"
					/>
					<Button
						icon={isPaused ? 'play' : 'pause'}
						text={isPaused ? 'Resume' : 'Pause'}
						small
						intent={isPaused ? 'success' : 'none'}
						onClick={onTogglePause}
					/>
				</div>
			</div>

			{/* Log Entries - Terminal Style */}
			<div
				ref={streamRef}
				className="flex-1 overflow-y-auto px-3 py-2 font-mono text-xs"
			>
				{isLoading && logs.length === 0 ? (
					<div className="flex items-center justify-center h-full">
						<Spinner />
					</div>
				) : logs.length === 0 ? (
					<div className="flex items-center justify-center h-full">
						<NonIdealState
							icon="search"
							title="No logs found"
							description="Try adjusting your filters or time range"
						/>
					</div>
				) : (
					logs.map((log) => (
						<LogEntry
							key={log.log_id}
							log={log}
							isSelected={selectedLogId === log.log_id}
							onClick={() => onLogClick(log.log_id)}
						/>
					))
				)}
				{hasMore && (
					<div className="flex items-center justify-center py-2">
						<Button icon="chevron-down" text="Load More" onClick={onLoadMore} />
					</div>
				)}
			</div>
		</div>
	)
}

