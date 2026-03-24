/**
 * Log Helper Utilities - Updated for Schema-driven filters
 * 
 * Common functions for formatting and handling log data
 */

/**
 * Log level constants
 */
export const LOG_LEVELS = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  CRITICAL: 'CRITICAL',
};



/**
 * Get color intent for log level (Blueprint intents)
 */
export const getLogLevelIntent = (level) => {
  switch (level) {
    case LOG_LEVELS.DEBUG:
      return 'none';
    case LOG_LEVELS.INFO:
      return 'primary';
    case LOG_LEVELS.WARNING:
      return 'warning';
    case LOG_LEVELS.ERROR:
      return 'danger';
    case LOG_LEVELS.CRITICAL:
      return 'danger';
    default:
      return 'none';
  }
};

/**
 * Get color class for log level
 */
export const getLogLevelColor = (level) => {
  switch (level) {
    case LOG_LEVELS.DEBUG:
      return 'text-gray-500';
    case LOG_LEVELS.INFO:
      return 'text-blue-500';
    case LOG_LEVELS.WARNING:
      return 'text-yellow-500';
    case LOG_LEVELS.ERROR:
      return 'text-red-500';
    case LOG_LEVELS.CRITICAL:
      return 'text-red-700';
    default:
      return 'text-gray-500';
  }
};

/**
 * Format timestamp to readable string
 */
export const formatTimestamp = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * Format relative time (e.g., "2 minutes ago")
 */
export const formatRelativeTime = (timestamp) => {
  const now = new Date();
  const date = new Date(timestamp);
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) {
    return 'just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
  }

  return formatTimestamp(timestamp);
};

/**
 * Parse time shortcuts like "now-1h" to actual ISO datetime
 */
export const parseTimeShortcut = (shortcut) => {
  const now = new Date()
  
  // Handle relative time shortcuts
  const relativeMatch = shortcut.match(/^now-(\d+)([mhd])$/)
  if (relativeMatch) {
    const [, amount, unit] = relativeMatch
    const value = parseInt(amount)
    
    switch (unit) {
      case 'm': // minutes
        return new Date(now.getTime() - value * 60 * 1000).toISOString()
      case 'h': // hours
        return new Date(now.getTime() - value * 60 * 60 * 1000).toISOString()
      case 'd': // days
        return new Date(now.getTime() - value * 24 * 60 * 60 * 1000).toISOString()
    }
  }
  
  // Handle named shortcuts
  switch (shortcut) {
    case 'today': {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return today.toISOString()
    }
    case 'yesterday': {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      yesterday.setHours(0, 0, 0, 0)
      return yesterday.toISOString()
    }
    case 'this_week': {
      const startOfWeek = new Date()
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay())
      startOfWeek.setHours(0, 0, 0, 0)
      return startOfWeek.toISOString()
    }
    case 'last_week': {
      const startOfLastWeek = new Date()
      startOfLastWeek.setDate(startOfLastWeek.getDate() - startOfLastWeek.getDay() - 7)
      startOfLastWeek.setHours(0, 0, 0, 0)
      return startOfLastWeek.toISOString()
    }
    default:
      return shortcut // Return as-is if not recognized
  }
}

/**
 * Build query filters from UI state
 * Now handles time shortcuts and schema-based filters
 */
export const buildQueryFilters = (state) => {
  const filters = {
    page_size: state.page_size || state.pageSize || 100,
    sort: state.sort || '-timestamp',
  };

  // Map all possible filter keys (updated for new backend)
  const filterMappings = {
    level: ['level', 'levels'],
    source: ['source', 'component'], // New backend uses 'source' but support legacy 'component'
    pipeline_id: ['pipeline_id', 'pipelineId'],
    tags: ['tags'],
    search: ['search'],
    time_start: ['time_start', 'timeStart'],
    time_end: ['time_end', 'timeEnd'],
    page: ['page'],
  };

  // Process each filter mapping
  Object.entries(filterMappings).forEach(([key, aliases]) => {
    for (const alias of aliases) {
      if (state[alias] !== undefined && state[alias] !== null) {
        // Handle arrays
        if (Array.isArray(state[alias]) && state[alias].length > 0) {
          filters[key] = state[alias];
        } 
        // Handle non-empty strings and numbers
        else if (state[alias] !== '' && state[alias] !== 'all') {
          filters[key] = state[alias];
        }
        break;
      }
    }
  });

  // Convert hours to time_start for relative time filtering (legacy support)
  if (state.hours && !filters.time_start) {
    const now = new Date();
    const hoursAgo = new Date(now.getTime() - state.hours * 60 * 60 * 1000);
    filters.time_start = hoursAgo.toISOString();
  }

  // Process time shortcuts if present
  if (filters.time_start && typeof filters.time_start === 'string' && 
      filters.time_start.startsWith('now-')) {
    filters.time_start = parseTimeShortcut(filters.time_start);
  }

  return filters;
};

/**
 * Parse error message from API error
 */
export const getErrorMessage = (error) => {
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unknown error occurred';
};

/**
 * Format number with commas
 */
export const formatNumber = (num) => {
  return num?.toLocaleString() || '0';
};

/**
 * Truncate long text
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

/**
 * Format tags for display
 */
export const formatTags = (tags) => {
  if (!tags || !Array.isArray(tags)) return [];
  return tags;
};

/**
 * Check if log is an error
 */
export const isErrorLog = (log) => {
  return log.level === LOG_LEVELS.ERROR || log.level === LOG_LEVELS.CRITICAL;
};



/**
 * Helper to get filter definition by key
 */
export const getFilterDef = (schema, filterKey) => {
  return schema?.filters?.[filterKey]
}

/**
 * Helper to get all available filters
 */
export const getAllFilters = (schema) => {
  return schema?.filters || {}
}

/**
 * Helper to get sort options
 */
export const getSortOptions = (schema) => {
  return schema?.sorting?.options || []
}

/**
 * Helper to get presets
 */
export const getPresets = (schema) => {
  return schema?.presets || []
}

/**
 * Helper to get time shortcuts
 */
export const getTimeShortcuts = (schema) => {
  return schema?.time_shortcuts || []
}

/**
 * Helper to get export config
 */
export const getExportConfig = (schema) => {
  return schema?.export || {}
}

/**
 * Helper to get pagination config
 */
export const getPaginationConfig = (schema) => {
  return schema?.pagination || {}
}


// export default {
//   LOG_LEVELS,
//   getLogLevelIntent,
//   getLogLevelColor,
//   formatTimestamp,
//   formatRelativeTime,
//   parseTimeShortcut,
//   buildQueryFilters,
//   getErrorMessage,
//   formatNumber,
//   truncateText,
//   formatTags,
//   isErrorLog,
//   getFilterDef,
//   getAllFilters,
//   getSortOptions,
//   getPresets,
//   getTimeShortcuts,
//   getExportConfig,
//   getPaginationConfig
// };