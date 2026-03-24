import { useEffect } from 'react'
import { Button, Tag, Spinner, Icon } from '@blueprintjs/core'
import { useLogDetail } from '../../../../hooks/useLogs'

export default function LogDetail({ logId, onClose, onViewContext }) {
	const { data: log, isLoading, error } = useLogDetail(logId)

	// Track when log changes for debugging and potential side effects
	useEffect(() => {
		if (log) {
			console.log('LogDetail updated with log:', log.log_id)
		}
	}, [log])

	if (isLoading) {
		return (
			<div className="h-full bg-gray-900 flex items-center justify-center border-t-2 border-blue-500">
				<Spinner size={30} />
				<span className="ml-3 text-gray-400">Loading log details...</span>
			</div>
		)
	}

	if (error) {
		return (
			<div className="h-full bg-gray-900 flex items-center justify-center border-t-2 border-red-500">
				<Icon icon="error" className="text-red-400 mr-2" />
				<span className="text-red-400">Failed to load log details: {error.message}</span>
			</div>
		)
	}

	if (!log) return null

	const getLevelIntent = (level) => {
		switch (level) {
			case 'ERROR':
			case 'CRITICAL':
				return 'danger'
			case 'WARNING':
				return 'warning'
			case 'INFO':
				return 'primary'
			default:
				return 'none'
		}
	}

	return (
		<div className="h-full bg-gray-900 flex flex-col overflow-hidden border-t-2 border-blue-500">
			{/* Header */}
			<div className="shrink-0 px-4 py-2 bg-gray-800 border-b border-gray-700">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-3">
						<Icon icon="document" className="text-blue-400" />
						<div className='flex gap-4 items-center'>
							<h3 className="text-sm font-semibold text-gray-100">Log Details</h3>
							<p className="text-[10px] text-gray-500 font-mono" style={{ marginBottom: '0px' }}>{log.log_id}</p>
						</div>
					</div>
					<Button
						icon="cross"
						minimal
						small
						intent="none"
						className="text-gray-400 hover:text-gray-200"
						onClick={onClose}
					/>
				</div>
			</div>

		{/* Scrollable Content */}
		<div className="flex-1 overflow-y-auto p-4 bg-black min-h-0">
			{/* Metadata Grid */}
			<div className="flex items-center flex-wrap gap-x-20 gap-y-4 mb-4">
					<div>
						<div className="text-gray-500 mb-1 uppercase text-[10px] font-semibold tracking-wider">Timestamp</div>
						<div className="text-gray-200 font-mono text-xs">
							{new Date(log.timestamp).toLocaleString()}
						</div>
					</div>
					<div>
						<div className="text-gray-500 mb-1 uppercase text-[10px] font-semibold tracking-wider">Level</div>
						<Tag intent={getLevelIntent(log.level)} className="font-semibold">
							{log.level}
						</Tag>
					</div>
					{log.source && (
						<div>
							<div className="text-gray-500 mb-1 uppercase text-[10px] font-semibold tracking-wider">Source</div>
							<div className="text-blue-300 text-xs">{log.source}</div>
						</div>
					)}
					{log.hostname && (
						<div>
							<div className="text-gray-500 mb-1 uppercase text-[10px] font-semibold tracking-wider">Hostname</div>
							<div className="text-gray-200 text-xs font-mono">{log.hostname}</div>
						</div>
					)}
					{log.process_id && (
						<div>
							<div className="text-gray-500 mb-1 uppercase text-[10px] font-semibold tracking-wider">Process ID</div>
							<div className="text-gray-200 text-xs font-mono">{log.process_id}</div>
						</div>
					)}
					{log.thread_id && (
						<div>
							<div className="text-gray-500 mb-1 uppercase text-[10px] font-semibold tracking-wider">Thread ID</div>
							<div className="text-gray-200 text-xs font-mono">{log.thread_id}</div>
						</div>
					)}
					{log.pipeline_id && (
						<div>
							<div className="text-gray-500 mb-1 uppercase text-[10px] font-semibold tracking-wider">Pipeline ID</div>
							<div className="text-purple-300 font-mono text-xs">{log.pipeline_id}</div>
						</div>
					)}
					{/* Tags */}
					{log.tags && log.tags.length > 0 && (
						<div className="">
							<div className="text-gray-500 text-xs mb-2 uppercase text-[10px] font-semibold tracking-wider flex items-center gap-2">
								<Icon icon="tag" size={12} />
								Tags
							</div>
							<div className="flex flex-wrap gap-2">
								{log.tags.map((tag, idx) => (
									<Tag key={idx} intent="primary" className="bg-blue-900 text-blue-100 border border-blue-700">
										{tag}
									</Tag>
								))}
							</div>
						</div>
					)}
				</div>

				{/* <Divider className="my-3 border-gray-800" /> */}

				{/* Message */}
				<div className="mb-4">
					<div className="text-gray-500 text-xs mb-2 uppercase text-[10px] font-semibold tracking-wider flex items-center gap-2">
						<Icon icon="chat" size={12} />
						Message
					</div>
					<div className="p-3 bg-gray-950 rounded text-sm text-gray-100 border border-gray-800 font-mono leading-relaxed text-left">
						{log.message}
					</div>
				</div>

				{/* Context Data */}
				{log.data && Object.keys(log.data).length > 0 && (
					<div className="mb-4">
						<div className="text-gray-500 text-xs mb-2 uppercase text-[10px] font-semibold tracking-wider flex items-center gap-2">
							<Icon icon="code" size={12} />
							Context Data
						</div>
						<pre className="p-3 bg-gray-950 rounded text-xs text-cyan-300 overflow-x-auto border border-gray-800 font-mono text-left">
							{JSON.stringify(log.data, null, 2)}
						</pre>
					</div>
				)}
			</div>

			{/* Actions - sticky footer */}
			{/* <div className="shrink-0 px-4 py-3 border-t border-gray-800 bg-gray-900 flex gap-2">
				<Button
					icon="eye-open"
					text="View Context"
					small
					intent="primary"
					onClick={onViewContext}
				/>
				<Button
					icon="heart"
					text="Component Health"
					small
					intent="none"
				/>
				<Button
					icon="duplicate"
					text="Find Similar"
					small
					intent="none"
				/>
			</div> */}
		</div>
	)
}

