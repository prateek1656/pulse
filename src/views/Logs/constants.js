
export const FILTER_PRESETS = [
	{ id: 'all', label: 'All Logs', icon: 'list', filters: {} },
	{ id: 'errors', label: 'Errors Only', icon: 'error', filters: { level: ['ERROR', 'CRITICAL'] } },
	{ id: 'warnings', label: 'Warnings+', icon: 'warning-sign', filters: { level: ['WARNING', 'ERROR', 'CRITICAL'] } },
	{ id: 'ai', label: 'AI Client', icon: 'learning', filters: { component: 'ai_client' } },
	{ id: 'db', label: 'Database', icon: 'database', filters: { component: 'db_writer' } },
]

