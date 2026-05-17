import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ClientProfile from './pages/ClientProfile.jsx'
import { isConnected } from './lib/supabase.js'

export default function App() {
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        {!isConnected && (
          <div style={{ padding: '8px 24px', background: '#6c63ff10', borderBottom: '1px solid #6c63ff20', fontSize: 12, color: '#9090a8' }}>
            🔌 <strong style={{ color: '#6c63ff' }}>Demo mode</strong> — add your Supabase credentials to <code style={{ fontFamily: 'DM Mono' }}>.env.local</code> to enable persistent storage
          </div>
        )}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/client/:id" element={<ClientProfile />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  )
}
