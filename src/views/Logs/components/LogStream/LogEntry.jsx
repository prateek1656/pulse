import { Icon } from '@blueprintjs/core'

const getHeatmapColor = (level) => {
	// Heatmap intensity indicator
	switch (level) {
		case 'ERROR':
		case 'CRITICAL':
			return 'bg-red-500/20 border-l-red-500'
		case 'WARNING':
			return 'bg-yellow-500/20 border-l-yellow-500'
		case 'INFO':
			return 'bg-cyan-500/10 border-l-cyan-500'
		default:
			return 'bg-gray-500/10 border-l-gray-500'
	}
}

const getLevelColor = (level) => {
	switch (level) {
		case 'ERROR':
		case 'CRITICAL':
			return 'text-red-400'
		case 'WARNING':
			return 'text-yellow-400'
		case 'INFO':
			return 'text-cyan-400'
		case 'DEBUG':
			return 'text-purple-400'
		default:
			return 'text-gray-400'
	}
}

const getLevelIcon = (level) => {
	switch (level) {
		case 'ERROR':
		case 'CRITICAL':
			return 'error'
		case 'WARNING':
			return 'warning-sign'
		case 'INFO':
			return 'info-sign'
		case 'DEBUG':
			return 'symbol-diamond'
		default:
			return 'dot'
	}
}

export default function LogEntry({ log, isSelected, onClick }) {
	const timestamp = new Date(log.timestamp).toLocaleTimeString('en-US', { hour12: false })
	const levelColor = getLevelColor(log.level)
	const levelIcon = getLevelIcon(log.level)
	const heatmapColor = getHeatmapColor(log.level)

	console.log(log);

	return (
		<div
			onClick={onClick}
			className={`
        w-full font-mono text-[13px] leading-relaxed cursor-pointer transition-all relative
        ${isSelected
					? `${heatmapColor} border-l-4 pl-3 shadow-lg`
					: `hover:bg-white/5 border-l-[3px] ${heatmapColor.includes('transparent') ? 'border-l-transparent' : heatmapColor.split(' ')[1]} pl-2`
				}
      `}
		>
			<div className="flex items-start gap-1 py-1">
				{/* Timestamp */}
				<span className="text-gray-500 shrink-0 select-none">
					{timestamp}
				</span>

				{/* Level Icon */}
				<span className={`${levelColor} shrink-0 w-5 flex items-center justify-center select-none`}>
					<Icon icon={levelIcon} size={14} />
				</span>

				{/* Level Text */}
				<span className={`${levelColor} font-semibold shrink-0 w-16 select-none`}>
					{log.level}
				</span>

				{/* Message */}
				<span className="text-gray-200 flex-1 text-left">
					{log.message}
				</span>

				{/* Metadata badges */}
				<div className="flex items-center gap-2 shrink-0">
					{log.source &&
						<span className="text-blue-300 shrink-0 select-none">
							[{log.source}]
						</span>
					}
					{log.pipeline_id && (
						<span className="text-[10px] text-purple-400 bg-purple-900/20 px-1.5 py-0.5 rounded">
							{log.pipeline_id.slice(0, 8)}
						</span>
					)}
					{isSelected && (
						<Icon icon="chevron-down" size={12} className="text-blue-400" />
					)}
				</div>
			</div>
		</div>
	)
}

