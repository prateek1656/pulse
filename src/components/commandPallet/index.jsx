import { useState, useEffect, useRef } from 'react'
import { Dialog, Icon } from '@blueprintjs/core'
import { useNavigate } from 'react-router-dom'

export default function CommandPalette({ isOpen, onClose, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  const commands = [
    {
      id: 'view-dashboard',
      label: 'View Dashboard',
      description: 'Go to main dashboard',
      icon: 'dashboard',
      action: () => { navigate('/'); onClose() },
      keywords: ['home', 'main'],
    },
    {
      id: 'view-logs',
      label: 'View Logs',
      description: 'View pipeline logs',
      icon: 'document',
      action: () => { navigate('/logs'); onClose() },
      keywords: ['log', 'console'],
    },
    {
      id: 'view-health',
      label: 'Component Health',
      description: 'View component health status',
      icon: 'heart',
      action: () => { navigate('/health'); onClose() },
      keywords: ['status', 'components'],
    },
    {
      id: 'pause-pipeline',
      label: 'Pause Pipeline',
      description: 'Pause current pipeline execution',
      icon: 'pause',
      action: () => { console.log('Pause'); onClose() },
      keywords: ['stop', 'halt'],
    },
    {
      id: 'resume-pipeline',
      label: 'Resume Pipeline',
      description: 'Resume paused pipeline',
      icon: 'play',
      action: () => { console.log('Resume'); onClose() },
      keywords: ['start', 'continue'],
    },
    {
      id: 'retry-failed',
      label: 'Retry Failed Records',
      description: 'Reprocess failed entities',
      icon: 'refresh',
      action: () => { console.log('Retry'); onClose() },
      keywords: ['rerun', 'reprocess'],
    },
    {
      id: 'export-metrics',
      label: 'Export Metrics',
      description: 'Download current metrics as CSV',
      icon: 'export',
      action: () => { console.log('Export'); onClose() },
      keywords: ['download', 'csv'],
    },
  ]

  const filteredCommands = commands.filter((cmd) => {
    const searchText = query.toLowerCase()
    return (
      cmd.label.toLowerCase().includes(searchText) ||
      cmd.description?.toLowerCase().includes(searchText) ||
      cmd.keywords?.some(k => k.includes(searchText))
    )
  })

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
      setSelectedIndex(0)
    }
  }, [isOpen])

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % filteredCommands.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length)
    } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
      e.preventDefault()
      filteredCommands[selectedIndex].action()
    }
  }

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      className="!bg-dark-2 !pb-0 w-[600px]"
      canOutsideClickClose
      canEscapeKeyClose
    >
      <div className="flex flex-col max-h-[70vh]">
        
        {/* Search Input */}
        <div className="p-4 border-b border-dark-5">
          <div className="flex items-center gap-3 px-3 py-2 bg-dark-3">
            <Icon icon="search" size={16} className="text-gray-500" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Type a command or search..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setSelectedIndex(0)
              }}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent border-none outline-none text-sm text-gray-200"
            />
          </div>
        </div>

        {/* Command List */}
        <div className="overflow-y-auto max-h-[50vh]">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Icon icon="search" size={32} className="mb-2" />
              <p>No commands found</p>
            </div>
          ) : (
            filteredCommands.map((cmd, idx) => (
              <button
                key={cmd.id}
                onClick={() => cmd.action()}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 text-left
                  transition-colors border-b border-dark-5 last:border-b-0
                  ${
                    idx === selectedIndex 
                      ? 'bg-blue-blueprint/20 border-l-2 border-l-blue-blueprint'
                      : 'hover:bg-dark-4'
                  }
                `}
              >
                <Icon 
                  icon={cmd.icon}
                  size={16}
                  className={idx === selectedIndex ? 'text-blue-blueprint' : 'text-gray-500'}
                />

                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-200">{cmd.label}</div>
                  {cmd.description && (
                    <div className="text-xs text-gray-500 mt-0.5">{cmd.description}</div>
                  )}
                </div>

                {idx === selectedIndex && (
                  <kbd className="px-2 py-1 text-xs bg-dark-4  text-gray-400">↵</kbd>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </Dialog>
  )
}
