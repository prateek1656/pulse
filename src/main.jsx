import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.jsx'

// Blueprint CSS imports (ORDER MATTERS)
import '@blueprintjs/core/lib/css/blueprint.css'
// import '@blueprintjs/core/lib/css/blueprint-dark.css';
import '@blueprintjs/icons/lib/css/blueprint-icons.css'
import '@blueprintjs/datetime/lib/css/blueprint-datetime.css'

import './App.css'

// Create a QueryClient instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // Retry failed requests once
      refetchOnWindowFocus: false, // Don't refetch on window focus
      staleTime: 30000, // Data is fresh for 30 seconds
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <div className="bp6-dark min-h-screen">
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
    </div>
  </StrictMode>,
)
