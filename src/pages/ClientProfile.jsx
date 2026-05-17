import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  getClient, getWeightLogs, getWorkoutLogs, getNutritionLogs,
  getLifestyleLogs, getCheckins, getMeasurements,
  addWorkoutLog, addWeightLog, addNutritionLog, addLifestyleLog,
  addCheckin, addMeasurement, deleteClient, exportClientCSV
} from '../lib/data.js'
import { initials, avatarStyle, weightTrend, isOnTrack, avg, generateInsights, formatDate, todayStr } from '../components/utils.js'
import InsightList from '../components/InsightList.jsx'
import Modal from '../components/Modal.jsx'
import { Line, Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler)

const CHART_OPTS = (color) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
  scales: {
    x: { grid: { color: '#ffffff08' }, ticks: { color: '#9090a8', font: { size: 11 } } },
    y: { grid: { color: '#ffffff08' }, ticks: { color: '#9090a8', font: { size: 11 } } }
  }
})

function GoalBadge({ goal }) { return <span className={`badge badge-${goal}`}>{goal}</span> }
function TrendBadge({ trend, goal }) {
  const icons = { up: '↑', down: '↓', flat: '→' }
  const onTrack = isOnTrack(trend, goal)
  const cls = onTrack ? 'badge-up' : trend === 'flat' ? 'badge-flat' : 'badge-down'
  return <span className={`badge ${cls}`}>{icons[trend]} {trend}</span>
}

const TABS = ['overview', 'workouts', 'nutrition', 'lifestyle', 'check-ins', 'measurements']

export default function ClientProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [client, setClient] = useState(null)
  const [wLogs, setWLogs] = useState([])
  const [workouts, setWorkouts] = useState([])
  const [nLogs, setNLogs] = useState([])
  const [lLogs, setLLogs] = useState([])
  const [checkins, setCheckins] = useState([])
  const [measurements, setMeasurements] = useState([])
  const [tab, setTab] = useState('overview')
  const [modal, setModal] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAll()
  }, [id])

  async function loadAll() {
    setLoading(true)
    const [c, w, wo, n, l, ch, m] = await Promise.all([
      getClient(id),
      getWeightLogs(id, 14),
      getWorkoutLogs(id, 50),
      getNutritionLogs(id, 14),
      getLifestyleLogs(id, 14),
      getCheckins(id, 20),
      getMeasurements(id)
    ])
    setClient(c.data)
    setWLogs(w.data || [])
    setWorkouts(wo.data || [])
    setNLogs(n.data || [])
    setLLogs(l.data || [])
    setCheckins(ch.data || [])
    setMeasurements(m.data || [])
    setLoading(false)
  }

  if (loading) return <><div className="topbar"><div className="topbar-title">Loading...</div></div><div className="content"><div className="empty-state">Loading client data...</div></div></>
  if (!client) return <><div className="topbar"><div className="topbar-title">Not found</div></div><div className="content"><div className="empty-state">Client not found</div></div></>

  const color = client.avatar_color || '#6c63ff'
  const trend = weightTrend(wLogs)
  const lastCheckin = checkins[0]
  const insights = generateInsights({ ...client, weight_logs: wLogs, workout_logs: workouts, nutrition_logs: nLogs, lifestyle_logs: lLogs })
  const latestWeight = wLogs[wLogs.length - 1]
  const latestMeasure = measurements[0]
  const pbs = workouts.filter(w => w.is_pb)

  const clientForExport = { ...client, weight_logs: wLogs, nutrition_logs: nLogs, lifestyle_logs: lLogs }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Topbar */}
      <div className="topbar">
        <div className="topbar-title">{client.name}</div>
        <div className="topbar-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => exportClientCSV(clientForExport)}>↓ Export CSV</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setModal('checkin')}>+ Check-in</button>
          <button className="btn btn-primary btn-sm" onClick={() => setModal('workout')}>+ Log workout</button>
        </div>
      </div>

      <div className="content">
        {/* Profile header */}
        <div className="card-lg" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div className="avatar" style={{ width: 64, height: 64, fontSize: 22, borderRadius: 18, ...avatarStyle(color) }}>
            {initials(client.name)}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.5px', marginBottom: 6 }}>{client.name}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <GoalBadge goal={client.goal} />
              <TrendBadge trend={trend} goal={client.goal} />
              <span className="tag">Last check-in: {lastCheckin?.date ? formatDate(lastCheckin.date) : 'None yet'}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 28 }}>
            {[
              ['Weight', latestWeight ? `${latestWeight.weight_kg}kg` : '–'],
              ['Body fat', latestWeight?.body_fat_pct ? `${latestWeight.body_fat_pct}%` : '–'],
              ['Adherence', lastCheckin?.adherence_pct ? `${lastCheckin.adherence_pct}%` : '–'],
            ].map(([label, val]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 600 }}>{val}</div>
                <div style={{ fontSize: 11, color: '#5a5a72', marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {TABS.map(t => (
            <div key={t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </div>
          ))}
        </div>

        {/* Tab content */}
        {tab === 'overview' && (
          <OverviewTab wLogs={wLogs} color={color} insights={insights} latestMeasure={latestMeasure} pbs={pbs} setModal={setModal} />
        )}
        {tab === 'workouts' && (
          <WorkoutsTab workouts={workouts} pbs={pbs} setModal={setModal} />
        )}
        {tab === 'nutrition' && (
          <NutritionTab nLogs={nLogs} setModal={setModal} />
        )}
        {tab === 'lifestyle' && (
          <LifestyleTab lLogs={lLogs} setModal={setModal} />
        )}
        {tab === 'check-ins' && (
          <CheckinsTab checkins={checkins} setModal={setModal} />
        )}
        {tab === 'measurements' && (
          <MeasurementsTab measurements={measurements} setModal={setModal} />
        )}
      </div>

      {/* Modals */}
      {modal === 'workout' && (
        <LogWorkoutModal
          clientId={id}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); loadAll() }}
        />
      )}
      {modal === 'checkin' && (
        <LogCheckinModal
          clientId={id}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); loadAll() }}
        />
      )}
      {modal === 'nutrition' && (
        <LogNutritionModal
          clientId={id}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); loadAll() }}
        />
      )}
      {modal === 'lifestyle' && (
        <LogLifestyleModal
          clientId={id}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); loadAll() }}
        />
      )}
      {modal === 'weight' && (
        <LogWeightModal
          clientId={id}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); loadAll() }}
        />
      )}
      {modal === 'measurement' && (
        <LogMeasurementModal
          clientId={id}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); loadAll() }}
        />
      )}
    </div>
  )
}

// ─── Tab components ──────────────────────────────────────────────────────────

function OverviewTab({ wLogs, color, insights, latestMeasure, pbs, setModal }) {
  const labels = wLogs.map(l => l.date?.slice(5))
  const weightData = { labels, datasets: [{ label: 'Weight', data: wLogs.map(l => l.weight_kg), borderColor: color, backgroundColor: color + '18', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: color }] }
  const bfData = { labels, datasets: [{ label: 'BF%', data: wLogs.map(l => l.body_fat_pct), borderColor: '#f59e0b', backgroundColor: '#f59e0b18', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#f59e0b' }] }
  return (
    <>
      <div className="grid-2">
        <div className="card-lg">
          <div className="card-header">
            <div className="card-title">Weight trend</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setModal('weight')}>+ Log weight</button>
          </div>
          <div className="chart-wrap" style={{ height: 180 }}>
            <Line data={weightData} options={CHART_OPTS(color)} />
          </div>
        </div>
        <div className="card-lg">
          <div className="card-header"><div className="card-title">Body fat %</div></div>
          <div className="chart-wrap" style={{ height: 180 }}>
            <Line data={bfData} options={CHART_OPTS('#f59e0b')} />
          </div>
        </div>
      </div>
      <div className="card-lg">
        <div className="card-header"><div className="card-title">Smart insights</div></div>
        <InsightList insights={insights} />
      </div>
      {latestMeasure && (
        <div className="card-lg">
          <div className="card-header">
            <div className="card-title">Measurements</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setModal('measurement')}>+ Update</button>
          </div>
          <div className="grid-3" style={{ margin: 0 }}>
            {[['Waist', latestMeasure.waist_cm, 'cm'], ['Chest', latestMeasure.chest_cm, 'cm'], ['Arms', latestMeasure.arms_cm, 'cm'], ['Hips', latestMeasure.hips_cm, 'cm'], ['Thighs', latestMeasure.thighs_cm, 'cm']].filter(([, v]) => v).map(([l, v, u]) => (
              <div key={l} style={{ background: '#1c1c28', borderRadius: 10, padding: '12px 14px' }}>
                <div style={{ fontSize: 11, color: '#5a5a72', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.5px' }}>{l}</div>
                <div style={{ fontSize: 22, fontWeight: 600 }}>{v}<span style={{ fontSize: 13, color: '#5a5a72', fontWeight: 400 }}>{u}</span></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

function WorkoutsTab({ workouts, pbs, setModal }) {
  return (
    <>
      {pbs.length > 0 && (
        <div className="card-lg">
          <div className="card-header"><div className="card-title">Personal bests</div></div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {pbs.map((w, i) => (
              <div key={i} style={{ background: '#6c63ff12', border: '1px solid #6c63ff22', borderRadius: 10, padding: '10px 14px' }}>
                <div style={{ fontSize: 11, color: '#6c63ff', marginBottom: 4, fontWeight: 500 }}>★ PB</div>
                <div style={{ fontWeight: 600 }}>{w.exercise}</div>
                <div style={{ fontSize: 13, color: '#9090a8' }}>{w.weight_kg || 'BW'}kg × {w.reps} — {formatDate(w.date)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="card-lg">
        <div className="card-header">
          <div className="card-title">Workout log</div>
          <button className="btn btn-ghost btn-sm" onClick={() => setModal('workout')}>+ Log workout</button>
        </div>
        {workouts.length ? (
          <table className="log-table">
            <thead><tr><th>Date</th><th>Exercise</th><th>Sets</th><th>Reps</th><th>Weight</th><th>Notes</th></tr></thead>
            <tbody>
              {workouts.map((w, i) => (
                <tr key={i}>
                  <td className="mono" style={{ fontSize: 12, color: '#5a5a72' }}>{formatDate(w.date)}</td>
                  <td style={{ fontWeight: 500 }}>{w.exercise}{w.is_pb && <span className="pb-badge">PB</span>}</td>
                  <td>{w.sets}</td><td>{w.reps}</td>
                  <td className="mono">{w.weight_kg || 'BW'}kg</td>
                  <td style={{ color: '#9090a8', fontSize: 12 }}>{w.notes || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <div className="empty-state">No workouts logged yet</div>}
      </div>
    </>
  )
}

function NutritionTab({ nLogs, setModal }) {
  const avgCal = Math.round(avg(nLogs, 'calories'))
  const avgPro = Math.round(avg(nLogs, 'protein_g'))
  const labels = nLogs.map(l => l.date?.slice(5))
  const calData = { labels, datasets: [{ label: 'Calories', data: nLogs.map(l => l.calories), backgroundColor: '#6c63ff44', borderColor: '#6c63ff', borderWidth: 1.5, borderRadius: 6 }] }
  const proData = { labels, datasets: [{ label: 'Protein (g)', data: nLogs.map(l => l.protein_g), backgroundColor: '#22c55e33', borderColor: '#22c55e', borderWidth: 1.5, borderRadius: 6 }] }
  return (
    <>
      <div className="grid-2">
        <div className="card"><div className="card-title">Avg calories</div><div className="metric-value">{avgCal.toLocaleString()}</div><div className="metric-sub">kcal · 7-day avg</div></div>
        <div className="card"><div className="card-title">Avg protein</div><div className="metric-value">{avgPro}<span style={{ fontSize: 14, color: '#5a5a72', fontWeight: 400 }}>g</span></div><div className="metric-sub">Daily average</div></div>
      </div>
      <div className="card-lg">
        <div className="card-header"><div className="card-title">Calories – daily</div><button className="btn btn-ghost btn-sm" onClick={() => setModal('nutrition')}>+ Log nutrition</button></div>
        <div className="chart-wrap" style={{ height: 180 }}><Bar data={calData} options={CHART_OPTS('#6c63ff')} /></div>
      </div>
      <div className="card-lg">
        <div className="card-header"><div className="card-title">Protein – daily</div></div>
        <div className="chart-wrap" style={{ height: 160 }}><Bar data={proData} options={CHART_OPTS('#22c55e')} /></div>
      </div>
    </>
  )
}

function LifestyleTab({ lLogs, setModal }) {
  const avgSleep = avg(lLogs, 'sleep_hours').toFixed(1)
  const avgSteps = Math.round(avg(lLogs, 'steps'))
  const labels = lLogs.map(l => l.date?.slice(5))
  const sleepData = { labels, datasets: [{ label: 'Sleep (hrs)', data: lLogs.map(l => l.sleep_hours), borderColor: '#3b82f6', backgroundColor: '#3b82f618', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#3b82f6' }] }
  const stepsData = { labels, datasets: [{ label: 'Steps', data: lLogs.map(l => l.steps), backgroundColor: '#14b8a633', borderColor: '#14b8a6', borderWidth: 1.5, borderRadius: 6 }] }
  return (
    <>
      <div className="grid-2">
        <div className="card"><div className="card-title">Avg sleep</div><div className="metric-value">{avgSleep}<span style={{ fontSize: 14, color: '#5a5a72', fontWeight: 400 }}>hrs</span></div></div>
        <div className="card"><div className="card-title">Avg steps</div><div className="metric-value">{avgSteps.toLocaleString()}</div></div>
      </div>
      <div className="card-lg">
        <div className="card-header"><div className="card-title">Sleep quality</div><button className="btn btn-ghost btn-sm" onClick={() => setModal('lifestyle')}>+ Log lifestyle</button></div>
        <div className="chart-wrap" style={{ height: 160 }}><Line data={sleepData} options={{ ...CHART_OPTS('#3b82f6'), scales: { ...CHART_OPTS().scales, y: { ...CHART_OPTS().scales?.y, min: 4, max: 10, grid: { color: '#ffffff08' }, ticks: { color: '#9090a8', font: { size: 11 } } } } }} /></div>
      </div>
      <div className="card-lg">
        <div className="card-header"><div className="card-title">Daily steps</div></div>
        <div className="chart-wrap" style={{ height: 160 }}><Bar data={stepsData} options={CHART_OPTS('#14b8a6')} /></div>
      </div>
    </>
  )
}

function CheckinsTab({ checkins, setModal }) {
  return (
    <div className="card-lg">
      <div className="card-header">
        <div className="card-title">Check-in history</div>
        <button className="btn btn-ghost btn-sm" onClick={() => setModal('checkin')}>+ New check-in</button>
      </div>
      {checkins.length ? checkins.map((ch, i) => (
        <div key={i} className="checkin-card">
          <div className="checkin-date">{formatDate(ch.date)}</div>
          <div className="checkin-row">
            {[['Weight', `${ch.weight_kg}kg`], ['Calories', ch.avg_calories], ['Protein', `${ch.avg_protein_g}g`], ['Adherence', `${ch.adherence_pct}%`]].map(([l, v]) => v && (
              <div key={l} className="checkin-stat">
                <div className="checkin-stat-l">{l}</div>
                <div className="checkin-stat-v" style={l === 'Adherence' ? { color: ch.adherence_pct >= 90 ? '#22c55e' : ch.adherence_pct >= 75 ? '#f59e0b' : '#ef4444' } : {}}>{v}</div>
              </div>
            ))}
          </div>
          {ch.photo_url && <img src={ch.photo_url} alt="Progress photo" className="photo-preview" />}
          {ch.notes && <div className="checkin-notes">{ch.notes}</div>}
        </div>
      )) : <div className="empty-state">No check-ins yet</div>}
    </div>
  )
}

function MeasurementsTab({ measurements, setModal }) {
  return (
    <div className="card-lg">
      <div className="card-header">
        <div className="card-title">Measurement history</div>
        <button className="btn btn-ghost btn-sm" onClick={() => setModal('measurement')}>+ Log measurements</button>
      </div>
      {measurements.length ? (
        <table className="log-table">
          <thead><tr><th>Date</th><th>Waist</th><th>Chest</th><th>Arms</th><th>Hips</th><th>Thighs</th></tr></thead>
          <tbody>
            {measurements.map((m, i) => (
              <tr key={i}>
                <td className="mono" style={{ fontSize: 12, color: '#5a5a72' }}>{formatDate(m.date)}</td>
                {['waist_cm', 'chest_cm', 'arms_cm', 'hips_cm', 'thighs_cm'].map(k => (
                  <td key={k}>{m[k] ? `${m[k]}cm` : '–'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : <div className="empty-state">No measurements logged yet</div>}
    </div>
  )
}

// ─── Log modals ──────────────────────────────────────────────────────────────

function LogWorkoutModal({ clientId, onClose, onSaved }) {
  const [form, setForm] = useState({ date: todayStr(), exercise: '', sets: '', reps: '', weight_kg: '', is_pb: false, notes: '' })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  async function save() {
    if (!form.exercise.trim()) return alert('Exercise is required')
    setSaving(true)
    await addWorkoutLog(clientId, { ...form, sets: +form.sets || 3, reps: +form.reps || 8, weight_kg: +form.weight_kg || 0 })
    onSaved()
  }
  return (
    <Modal title="Log workout" onClose={onClose}>
      <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => set('date', e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Exercise</label><input className="form-input" value={form.exercise} onChange={e => set('exercise', e.target.value)} placeholder="e.g. Bench Press" autoFocus /></div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Sets</label><input type="number" className="form-input" value={form.sets} onChange={e => set('sets', e.target.value)} placeholder="4" /></div>
        <div className="form-group"><label className="form-label">Reps</label><input type="number" className="form-input" value={form.reps} onChange={e => set('reps', e.target.value)} placeholder="6" /></div>
      </div>
      <div className="form-group"><label className="form-label">Weight (kg, 0 for bodyweight)</label><input type="number" className="form-input" value={form.weight_kg} onChange={e => set('weight_kg', e.target.value)} placeholder="100" /></div>
      <div className="form-check">
        <input type="checkbox" id="pb" checked={form.is_pb} onChange={e => set('is_pb', e.target.checked)} />
        <label className="form-label" style={{ margin: 0, cursor: 'pointer' }} htmlFor="pb">Personal best ★</label>
      </div>
      <div className="form-group"><label className="form-label">Notes (optional)</label><input className="form-input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="How it felt..." /></div>
      <button className="btn btn-primary btn-full" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save workout'}</button>
    </Modal>
  )
}

function LogCheckinModal({ clientId, onClose, onSaved }) {
  const [form, setForm] = useState({ date: todayStr(), weight_kg: '', adherence_pct: '', avg_calories: '', avg_protein_g: '', notes: '' })
  const [photo, setPhoto] = useState(null)
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  async function save() {
    setSaving(true)
    await addCheckin(clientId, { ...form, weight_kg: +form.weight_kg || null, adherence_pct: +form.adherence_pct || null, avg_calories: +form.avg_calories || null, avg_protein_g: +form.avg_protein_g || null }, photo)
    onSaved()
  }
  return (
    <Modal title="Weekly check-in" onClose={onClose}>
      <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => set('date', e.target.value)} /></div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Weight (kg)</label><input type="number" className="form-input" value={form.weight_kg} onChange={e => set('weight_kg', e.target.value)} placeholder="82.5" /></div>
        <div className="form-group"><label className="form-label">Adherence (%)</label><input type="number" className="form-input" value={form.adherence_pct} onChange={e => set('adherence_pct', e.target.value)} placeholder="90" /></div>
      </div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Avg calories</label><input type="number" className="form-input" value={form.avg_calories} onChange={e => set('avg_calories', e.target.value)} placeholder="2900" /></div>
        <div className="form-group"><label className="form-label">Avg protein (g)</label><input type="number" className="form-input" value={form.avg_protein_g} onChange={e => set('avg_protein_g', e.target.value)} placeholder="185" /></div>
      </div>
      <div className="form-group"><label className="form-label">Notes</label><textarea className="form-input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="How they felt, adherence, training quality..." /></div>
      <div className="form-group">
        <label className="form-label">Progress photo (optional)</label>
        <label className="photo-upload-area">
          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => setPhoto(e.target.files[0])} />
          {photo ? `📷 ${photo.name}` : '+ Upload photo'}
        </label>
      </div>
      <button className="btn btn-primary btn-full" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save check-in'}</button>
    </Modal>
  )
}

function LogNutritionModal({ clientId, onClose, onSaved }) {
  const [form, setForm] = useState({ date: todayStr(), calories: '', protein_g: '', carbs_g: '', fats_g: '' })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  async function save() {
    setSaving(true)
    await addNutritionLog(clientId, { ...form, calories: +form.calories || null, protein_g: +form.protein_g || null, carbs_g: +form.carbs_g || null, fats_g: +form.fats_g || null })
    onSaved()
  }
  return (
    <Modal title="Log nutrition" onClose={onClose}>
      <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => set('date', e.target.value)} /></div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Calories</label><input type="number" className="form-input" value={form.calories} onChange={e => set('calories', e.target.value)} placeholder="2900" /></div>
        <div className="form-group"><label className="form-label">Protein (g)</label><input type="number" className="form-input" value={form.protein_g} onChange={e => set('protein_g', e.target.value)} placeholder="185" /></div>
      </div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Carbs (g)</label><input type="number" className="form-input" value={form.carbs_g} onChange={e => set('carbs_g', e.target.value)} placeholder="300" /></div>
        <div className="form-group"><label className="form-label">Fats (g)</label><input type="number" className="form-input" value={form.fats_g} onChange={e => set('fats_g', e.target.value)} placeholder="90" /></div>
      </div>
      <button className="btn btn-primary btn-full" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save nutrition'}</button>
    </Modal>
  )
}

function LogLifestyleModal({ clientId, onClose, onSaved }) {
  const [form, setForm] = useState({ date: todayStr(), sleep_hours: '', steps: '', water_litres: '' })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  async function save() {
    setSaving(true)
    await addLifestyleLog(clientId, { ...form, sleep_hours: +form.sleep_hours || null, steps: +form.steps || null, water_litres: +form.water_litres || null })
    onSaved()
  }
  return (
    <Modal title="Log lifestyle" onClose={onClose}>
      <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => set('date', e.target.value)} /></div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Sleep (hours)</label><input type="number" className="form-input" step="0.5" value={form.sleep_hours} onChange={e => set('sleep_hours', e.target.value)} placeholder="7.5" /></div>
        <div className="form-group"><label className="form-label">Steps</label><input type="number" className="form-input" value={form.steps} onChange={e => set('steps', e.target.value)} placeholder="8000" /></div>
      </div>
      <div className="form-group"><label className="form-label">Water (litres)</label><input type="number" className="form-input" step="0.1" value={form.water_litres} onChange={e => set('water_litres', e.target.value)} placeholder="2.5" /></div>
      <button className="btn btn-primary btn-full" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save lifestyle'}</button>
    </Modal>
  )
}

function LogWeightModal({ clientId, onClose, onSaved }) {
  const [form, setForm] = useState({ date: todayStr(), weight_kg: '', body_fat_pct: '' })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  async function save() {
    if (!form.weight_kg) return alert('Weight is required')
    setSaving(true)
    await addWeightLog(clientId, { ...form, weight_kg: +form.weight_kg, body_fat_pct: +form.body_fat_pct || null })
    onSaved()
  }
  return (
    <Modal title="Log weight" onClose={onClose}>
      <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => set('date', e.target.value)} /></div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Weight (kg)</label><input type="number" className="form-input" step="0.1" value={form.weight_kg} onChange={e => set('weight_kg', e.target.value)} placeholder="82.5" autoFocus /></div>
        <div className="form-group"><label className="form-label">Body fat % (optional)</label><input type="number" className="form-input" step="0.1" value={form.body_fat_pct} onChange={e => set('body_fat_pct', e.target.value)} placeholder="16.5" /></div>
      </div>
      <button className="btn btn-primary btn-full" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save weight'}</button>
    </Modal>
  )
}

function LogMeasurementModal({ clientId, onClose, onSaved }) {
  const [form, setForm] = useState({ date: todayStr(), waist_cm: '', chest_cm: '', arms_cm: '', hips_cm: '', thighs_cm: '' })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  async function save() {
    setSaving(true)
    const parsed = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, k === 'date' ? v : (+v || null)]))
    await addMeasurement(clientId, parsed)
    onSaved()
  }
  return (
    <Modal title="Log measurements" onClose={onClose}>
      <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => set('date', e.target.value)} /></div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Waist (cm)</label><input type="number" className="form-input" step="0.5" value={form.waist_cm} onChange={e => set('waist_cm', e.target.value)} placeholder="83" /></div>
        <div className="form-group"><label className="form-label">Chest (cm)</label><input type="number" className="form-input" step="0.5" value={form.chest_cm} onChange={e => set('chest_cm', e.target.value)} placeholder="104" /></div>
      </div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Arms (cm)</label><input type="number" className="form-input" step="0.5" value={form.arms_cm} onChange={e => set('arms_cm', e.target.value)} placeholder="38.5" /></div>
        <div className="form-group"><label className="form-label">Hips (cm)</label><input type="number" className="form-input" step="0.5" value={form.hips_cm} onChange={e => set('hips_cm', e.target.value)} placeholder="98" /></div>
      </div>
      <div className="form-group"><label className="form-label">Thighs (cm)</label><input type="number" className="form-input" step="0.5" value={form.thighs_cm} onChange={e => set('thighs_cm', e.target.value)} placeholder="62" /></div>
      <button className="btn btn-primary btn-full" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save measurements'}</button>
    </Modal>
  )
}
