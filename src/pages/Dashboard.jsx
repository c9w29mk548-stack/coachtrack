import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getClients } from '../lib/data.js'
import { initials, avatarStyle, weightTrend, isOnTrack, generateInsights, formatDate } from '../components/utils.js'
import InsightList from '../components/InsightList.jsx'

function GoalBadge({ goal }) {
  return <span className={`badge badge-${goal}`}>{goal}</span>
}

function TrendBadge({ trend, goal }) {
  const icons = { up: '↑', down: '↓', flat: '→' }
  const onTrack = isOnTrack(trend, goal)
  const cls = onTrack ? 'badge-up' : trend === 'flat' ? 'badge-flat' : 'badge-down'
  return <span className={`badge ${cls}`}>{icons[trend]} {trend}</span>
}

export default function Dashboard() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    getClients().then(({ data }) => {
      setClients(data || [])
      setLoading(false)
    })
  }, [])

  const onTrackCount = clients.filter(c => isOnTrack(weightTrend(c.weight_logs || []), c.goal)).length
  const thisWeekCheckins = clients.filter(c => {
    const lastCheckin = c.checkins?.[0]?.date
    if (!lastCheckin) return false
    const diff = (Date.now() - new Date(lastCheckin)) / (1000 * 60 * 60 * 24)
    return diff <= 7
  }).length
  const avgAdherence = Math.round(
    clients.flatMap(c => c.checkins?.slice(0, 2) || [])
      .map(ch => ch.adherence_pct)
      .filter(Boolean)
      .reduce((a, b, _, arr) => a + b / arr.length, 0)
  ) || 0

  // Gather all insights across clients
  const allInsights = clients.flatMap(c =>
    generateInsights(c).slice(0, 2).map(ins => ({
      ...ins,
      title: `${c.name.split(' ')[0]}: ${ins.title}`
    }))
  ).slice(0, 6)

  // Recent workouts across all clients
  const recentWorkouts = clients
    .flatMap(c => (c.workout_logs || []).slice(0, 2).map(w => ({ ...w, clientName: c.name.split(' ')[0] })))
    .sort((a, b) => b.date?.localeCompare(a.date))
    .slice(0, 6)

  if (loading) return <div className="content"><div className="empty-state">Loading...</div></div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="topbar">
        <div className="topbar-title">Dashboard</div>
      </div>
      <div className="content">
        <div className="grid-4">
          <div className="card">
            <div className="card-title">Total clients</div>
            <div className="metric-value">{clients.length}</div>
            <div className="metric-sub">Active</div>
          </div>
          <div className="card">
            <div className="card-title">On track</div>
            <div className="metric-value" style={{ color: '#22c55e' }}>{onTrackCount}</div>
            <div className="metric-sub">Trending correctly</div>
          </div>
          <div className="card">
            <div className="card-title">Check-ins</div>
            <div className="metric-value">{thisWeekCheckins}</div>
            <div className="metric-sub">This week</div>
          </div>
          <div className="card">
            <div className="card-title">Avg adherence</div>
            <div className="metric-value" style={{ color: '#6c63ff' }}>{avgAdherence || '–'}{avgAdherence ? '%' : ''}</div>
            <div className="metric-sub">Last check-ins</div>
          </div>
        </div>

        <div className="section-header">Clients</div>
        <div className="grid-2" style={{ marginBottom: 24 }}>
          {clients.map((c, i) => {
            const wLogs = c.weight_logs || []
            const trend = weightTrend(wLogs)
            const lastCheckin = c.checkins?.[0]
            const adherence = lastCheckin?.adherence_pct || 85
            const color = c.avatar_color || '#6c63ff'
            return (
              <div key={c.id} className="client-card" onClick={() => navigate(`/client/${c.id}`)}>
                <div className="client-card-top">
                  <div className="avatar" style={{ width: 44, height: 44, fontSize: 15, borderRadius: 14, ...avatarStyle(color) }}>
                    {initials(c.name)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="client-name">{c.name}</div>
                    <div className="client-meta">Last check-in: {lastCheckin?.date ? formatDate(lastCheckin.date) : 'None yet'}</div>
                  </div>
                  <GoalBadge goal={c.goal} />
                </div>
                <div style={{ marginBottom: 10 }}>
                  <TrendBadge trend={trend} goal={c.goal} />
                </div>
                <div className="progress-bar-wrap">
                  <div className="progress-bar-fill" style={{ width: `${adherence}%`, background: color }} />
                </div>
                <div style={{ fontSize: 11, color: '#5a5a72', marginTop: 4 }}>Adherence: {adherence}%</div>
                <div className="client-stats">
                  <div>
                    <div className="client-stat-label">Weight</div>
                    <div className="client-stat-val">{wLogs[wLogs.length - 1]?.weight_kg ?? '–'}kg</div>
                  </div>
                  <div>
                    <div className="client-stat-label">Calories</div>
                    <div className="client-stat-val">{c.nutrition_logs?.[c.nutrition_logs.length - 1]?.calories ?? '–'}</div>
                  </div>
                  <div>
                    <div className="client-stat-label">Protein</div>
                    <div className="client-stat-val">{c.nutrition_logs?.[c.nutrition_logs.length - 1]?.protein_g ?? '–'}g</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="grid-2">
          <div className="card-lg">
            <div className="card-header">
              <div className="card-title">Smart insights</div>
              <span className="tag">Auto-generated</span>
            </div>
            <InsightList insights={allInsights} />
          </div>
          <div className="card-lg">
            <div className="card-header"><div className="card-title">Recent workouts</div></div>
            {recentWorkouts.length ? (
              <table className="log-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Exercise</th>
                    <th>Top set</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentWorkouts.map((w, i) => (
                    <tr key={i}>
                      <td style={{ color: '#9090a8' }}>{w.clientName}</td>
                      <td style={{ fontWeight: 500 }}>
                        {w.exercise}
                        {w.is_pb && <span className="pb-badge">PB</span>}
                      </td>
                      <td className="mono" style={{ fontSize: 12 }}>{w.sets}×{w.reps} @ {w.weight_kg || 'BW'}kg</td>
                      <td style={{ color: '#5a5a72' }}>{formatDate(w.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">No workouts logged yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
