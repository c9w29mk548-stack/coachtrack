import { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { getClients } from '../lib/data.js'
import { initials, avatarStyle } from './utils.js'
import AddClientModal from './AddClientModal.jsx'

export default function Sidebar() {
  const [clients, setClients] = useState([])
  const [showAddModal, setShowAddModal] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    loadClients()
  }, [location])

  async function loadClients() {
    const { data } = await getClients()
    if (data) setClients(data)
  }

  return (
    <>
      <div className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">💪</div>
          <span className="logo-text">CoachTrack</span>
        </div>

        <div className="sidebar-nav">
          <div className="nav-label">Menu</div>
          <NavLink to="/" className={({ isActive }) => `nav-item${isActive && location.pathname === '/' ? ' active' : ''}`}>
            <svg className="nav-icon" viewBox="0 0 16 16" fill="currentColor">
              <rect x="1" y="1" width="6" height="6" rx="1.5"/>
              <rect x="9" y="1" width="6" height="6" rx="1.5"/>
              <rect x="1" y="9" width="6" height="6" rx="1.5"/>
              <rect x="9" y="9" width="6" height="6" rx="1.5"/>
            </svg>
            Dashboard
          </NavLink>
        </div>

        <div className="client-list">
          <div className="nav-label">Clients</div>
          {clients.map((c, i) => (
            <NavLink
              key={c.id}
              to={`/client/${c.id}`}
              className={({ isActive }) => `client-mini${isActive ? ' active' : ''}`}
            >
              <div className="avatar" style={avatarStyle(c.avatar_color || '#6c63ff')}>
                {initials(c.name)}
              </div>
              <div className="client-mini-info">
                <div className="client-mini-name">{c.name}</div>
                <div className="client-mini-goal">{c.goal}</div>
              </div>
            </NavLink>
          ))}
          <button
            className="btn btn-ghost btn-sm"
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
            onClick={() => setShowAddModal(true)}
          >
            + Add Client
          </button>
        </div>
      </div>

      {showAddModal && (
        <AddClientModal
          onClose={() => setShowAddModal(false)}
          onSaved={(client) => {
            setShowAddModal(false)
            loadClients()
            navigate(`/client/${client.id}`)
          }}
        />
      )}
    </>
  )
}
