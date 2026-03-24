import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Icon, Tooltip, Button } from '@blueprintjs/core'
// import { useDashboardStatus } from '../../hooks/useDashboardStatus'

const navigationItems = [
  {
    id: 'dashboard',
    label: 'Data Insights',
    icon: 'dashboard',
    path: '/data-insights',
    description: 'Main pipeline dashboard',
  },
  {
    id: 'atlas',
    label: 'ATLAS',
    icon: 'globe-network',
    path: '/atlas',
    description: 'Advanced Time-travel & Audit System',
  },
  {
    id: 'logs',
    label: 'Logs',
    icon: 'console',
    path: '/logs',
    description: 'View pipeline logs',
  },
  {
    id: 'staging-buckets',
    label: 'Staging Buckets',
    icon: 'database',
    path: '/staging-buckets',
    description: 'Database statistics',
  },
  {
    id: 'health',
    label: 'Health',
    icon: 'heart',
    path: '/health',
    description: 'Component health monitoring',
  },
  {
    id: 'components',
    label: 'Components',
    icon: 'cube',
    path: '/components',
    description: 'Component management',
  },
]

function NavItem({ item, isActive, hasAlert, isCollapsed }) {
  const navigate = useNavigate()

  const button = (
    <button
      onClick={() => navigate(item.path)}
      className={`
        w-full flex items-center gap-3 px-4 py-3
        text-left transition-all duration-200
        border-l-2 relative
        ${isActive 
          ? 'bg-dark-4 border-l-blue-blueprint text-blue-blueprint' 
          : 'border-l-transparent text-gray-400 hover:bg-dark-4 hover:text-gray-200'
        }
      `}
    >
      {/* Icon */}
      <Icon 
        icon={item.icon} 
        size={16}
        className={isActive ? 'text-blue-blueprint' : 'text-gray-500'}
      />

      {/* Label (hidden when collapsed) */}
      {!isCollapsed && (
        <>
          <span className="text-sm font-medium flex-1">
            {item.label}
          </span>

          {/* Alert Badge */}
          {hasAlert && (
            <span className="w-2 h-2 bg-red-blueprint rounded-full animate-pulse" />
          )}

          {/* Active Indicator */}
          {isActive && (
            <Icon icon="chevron-right" size={12} className="text-blue-blueprint" />
          )}
        </>
      )}

      {/* Alert Badge for Collapsed State */}
      {isCollapsed && hasAlert && (
        <span className="absolute top-2 right-2 w-2 h-2 bg-red-blueprint rounded-full animate-pulse" />
      )}
    </button>
  )

  // Show tooltip only when collapsed
  if (isCollapsed) {
    return (
      <Tooltip content={item.label} position="right" hoverOpenDelay={200}>
        {button}
      </Tooltip>
    )
  }

  return button
}

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const location = useLocation()
//   const { data } = useDashboardStatus()

	const data = {
		metrics: {
		  errors_24h: 3,      // triggers Logs alert
		  warnings_24h: 12,
		  total_runs: 148,
		},
		components: [
		  { id: 'scheduler', name: 'Scheduler', status: 'healthy' },
		  { id: 'worker-1', name: 'Worker 1', status: 'degraded' },  // triggers Health alert
		  { id: 'worker-2', name: 'Worker 2', status: 'healthy' },
		  { id: 'queue', name: 'Queue', status: 'healthy' },
		],
		pipeline: {
		  status: 'running',  // running | idle | error
		  progress: 0.42,      // 42%
		  updated_at: new Date().toISOString(),
		},
	  }

  // Determine which items should show alerts
  const hasLogsAlert = data?.metrics?.errors_24h > 0
  const hasHealthAlert = data?.components?.some(c => c.status !== 'healthy')

  const getAlertStatus = (itemId) => {
    switch (itemId) {
      case 'logs':
        return hasLogsAlert
      case 'health':
        return hasHealthAlert
      default:
        return false
    }
  }

  return (
    <aside 
      className={`
        bg-dark-3 border-r border-dark-5 flex flex-col overflow-hidden
        transition-all duration-300
        ${isCollapsed ? 'w-[60px]' : 'w-[200px]'}
      `}
    >
      {/* Collapse Toggle */}
      <div className="p-2 border-b border-dark-5 flex justify-end">
        <Button
          icon={isCollapsed ? 'menu-open' : 'menu-closed'}
          minimal
          small
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hover:bg-dark-4"
        />
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto py-2">
        <div className="space-y-1">
          {navigationItems.map((item) => (
            <NavItem
              key={item.id}
              item={item}
              isActive={location.pathname === item.path}
              hasAlert={getAlertStatus(item.id)}
              isCollapsed={isCollapsed}
            />
          ))}
        </div>
      </div>

      {/* Footer Section */}
      {!isCollapsed && (
        <div className="border-t border-dark-5 p-4">
          <div className="text-xs text-gray-600 space-y-1">
            <div className="flex items-center justify-between">
              <span>Pipeline Status</span>
              <span className={`
                text-xs font-semibold uppercase
                ${data?.pipeline?.status === 'running' ? 'text-green-blueprint' : 'text-gray-500'}
              `}>
                {data?.pipeline?.status || 'Idle'}
              </span>
            </div>
            {data?.pipeline?.progress !== undefined && (
              <div className="flex items-center justify-between">
                <span>Progress</span>
                <span className="text-blue-blueprint font-mono">
                  {(data.pipeline.progress * 100).toFixed(1)}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  )
}