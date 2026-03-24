import { useState, useRef, useEffect } from 'react'
import { Icon, Button, Tooltip, Tag } from '@blueprintjs/core'
// import { useDashboardStatus } from '../../hooks/useDashboardStatus'
import CommandPalette from '../../commandPallet'

export default function AppNavbar() {
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const searchInputRef = useRef(null)
  // const { data } = useDashboardStatus()
  const data = {
    pipeline: { status: 'running' },
    metrics: { errors_24h: 3, warnings_24h: 5 },
    }

  // Command palette keyboard shortcut (Cmd/Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setShowCommandPalette(true)
      }
      if (e.key === 'Escape') {
        setShowCommandPalette(false)
        setSearchQuery('')
        searchInputRef.current?.blur()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Quick actions based on pipeline state
  const getQuickActions = () => {
    const isRunning = data?.pipeline?.status === 'running'
    const isPaused = data?.pipeline?.status === 'paused'

    return [
      {
        icon: isRunning ? 'pause' : isPaused ? 'play' : 'play',
        tooltip: isRunning ? 'Pause Pipeline' : 'Resume Pipeline',
        onClick: () => console.log('Toggle pipeline'),
        intent: isRunning ? 'warning' : 'success',
        disabled: data?.pipeline?.status === 'idle',
      },
      {
        icon: 'stop',
        tooltip: 'Stop Pipeline',
        onClick: () => console.log('Stop pipeline'),
        intent: 'danger',
        disabled: !isRunning && !isPaused,
      },
      {
        icon: 'refresh',
        tooltip: 'Retry Failed',
        onClick: () => console.log('Retry failed'),
        disabled: !data?.metrics?.errors_24h,
      },
    ]
  }

  const getStatusInfo = () => {
    if (!data) return { text: 'Loading...', color: 'bg-gray-500' }

    const status = data.pipeline?.status
    switch (status) {
      case 'running':
        return { text: 'RUNNING', color: 'bg-green-blueprint' }
      case 'paused':
        return { text: 'PAUSED', color: 'bg-orange-blueprint' }
      case 'failed':
        return { text: 'FAILED', color: 'bg-red-blueprint' }
      case 'completed':
        return { text: 'COMPLETED', color: 'bg-blue-blueprint' }
      default:
        return { text: 'IDLE', color: 'bg-gray-500' }
    }
  }

  const statusInfo = getStatusInfo()
  const quickActions = getQuickActions()

  return (
    <>
      <nav className="h-[50px] bg-dark-3 border-b border-dark-5 flex items-center justify-around gap-4">
        
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="text-lg font-bold tracking-wider text-blue-blueprint flex items-center gap-2 px-2">
            <span className='text-blue-500 tracking-widest text-3xl'> HHC XRAY</span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-2xl">
          <div
            className={`
              relative flex items-center gap-2 px-3 py-1.5 
              bg-dark-2 border transition-all duration-200
              ${searchFocused 
                ? 'border-blue-blueprint shadow-lg shadow-blue-blueprint/20' 
                : 'border-dark-5'
              }
            `}
          >
            <Icon 
              icon="search" 
              size={14} 
              className={searchFocused ? 'text-blue-blueprint' : 'text-gray-500'} 
            />
            
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search or type command... (⌘K)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.startsWith('/')) {
                  setShowCommandPalette(true)
                }
              }}
              className="
                flex-1 bg-transparent border-none outline-none 
                text-sm text-gray-200 placeholder-gray-600
              "
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-gray-500 hover:text-gray-300"
              >
                <Icon icon="cross" size={12} />
              </button>
            )}

            <div className="flex items-center gap-1 text-xs text-gray-600 border-l border-dark-5 pl-2">
              <kbd className="px-1.5 py-0.5 bg-dark-4  text-[10px]">⌘</kbd>
              <kbd className="px-1.5 py-0.5 bg-dark-4  text-[10px]">K</kbd>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        {/* <div className="flex items-center gap-2">
          {quickActions.map((action, idx) => (
            <Tooltip key={idx} content={action.tooltip} position="bottom">
              <Button
                icon={action.icon}
                minimal
                small
                intent={action.intent}
                disabled={action.disabled}
                onClick={action.onClick}
                className="hover:bg-dark-4"
              />
            </Tooltip>
          ))}
        </div> */}

        {/* Status Indicators */}
        <div className="flex items-center gap-3 border-l border-dark-5 pl-4">

          {/* Pipeline Status */}
          {/* <Tooltip content="Pipeline Status" position="bottom">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2  ${statusInfo.color} animate-pulse`} />
              <span className="text-xs font-medium text-gray-300">
                {statusInfo.text}
              </span>
            </div>
          </Tooltip> */}

          {/* Errors */}
          {/* {data?.metrics?.errors_24h ? (
            <Tooltip content="Errors in last 24h" position="bottom">
              <Tag
                minimal
                intent="danger"
                icon="error"
                className="cursor-pointer hover:bg-red-blueprint/10"
              >
                {data.metrics.errors_24h}
              </Tag>
            </Tooltip>
          ) : null} */}

          {/* Warnings */}
          {/* {data?.metrics?.warnings_24h ? (
            <Tooltip content="Warnings in last 24h" position="bottom">
              <Tag
                minimal
                intent="warning"
                icon="warning-sign"
                className="cursor-pointer hover:bg-orange-blueprint/10"
              >
                {data.metrics.warnings_24h}
              </Tag>
            </Tooltip>
          ) : null} */}

          {/* Notifications */}
          {/* <Tooltip content="Notifications" position="bottom">
            <Button
              icon="notifications"
              minimal
              small
              className="hover:bg-dark-4 relative"
            >
              {(data?.metrics?.errors_24h || data?.metrics?.warnings_24h) && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-blueprint " />
              )}
            </Button>
          </Tooltip> */}

          {/* Settings */}
          {/* <Tooltip content="Settings" position="bottom">
            <Button
              icon="cog"
              minimal
              small
              className="hover:bg-dark-4"
            />
          </Tooltip> */}
        </div>
      </nav>

      {/* Command Palette Modal */}
      {showCommandPalette && (
        <CommandPalette
          isOpen={showCommandPalette}
          onClose={() => setShowCommandPalette(false)}
          initialQuery={searchQuery}
        />
      )}
    </>
  )
}
