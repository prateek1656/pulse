import { useState } from 'react'
import './App.css'
import AppNavbar from './components/layout/AppNavbar'
import { Routes, Route } from 'react-router-dom'
import MainPanel from './components/layout/MainPanel'
import Sidebar from './components/layout/Sidebar'
import Logs from './views/Logs'
import DataCenter from './views/DataCenter'
import DataInsights from './views/DataInsights'
import Atlas from './views/Atlas'

function App() {

  return (
    <>
        <div className="bp5-dark w-screen h-screen flex flex-col bg-gray-950 text-white overflow-hidden">
        <AppNavbar/>
        <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <MainPanel>
          <Routes>
            <Route path="/data-insights" element={<DataInsights />} />
            <Route path="/logs" element={<Logs />} />
            <Route path="/staging-buckets" element={<DataCenter />} />
            <Route path="/atlas" element={<Atlas />} />
            {/* <Route path="/health" element={<Health />} />
            <Route path="/components" element={<Components />} /> */}
          </Routes>
        </MainPanel>
        </div>
      </div>
    </>
  )
}

export default App
