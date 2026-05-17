import { useState } from 'react'
import Modal from './Modal.jsx'
import { createClient } from '../lib/data.js'
import { AVATAR_COLORS } from './utils.js'

export default function AddClientModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    name: '', goal: 'bulk', avatar_color: AVATAR_COLORS[0], notes: ''
  })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function save() {
    if (!form.name.trim()) return alert('Name is required')
    setSaving(true)
    const { data, error } = await createClient(form)
    setSaving(false)
    if (error) return alert('Error: ' + error.message)
    onSaved(data)
  }

  return (
    <Modal title="Add new client" onClose={onClose}>
      <div className="form-group">
        <label className="form-label">Full name</label>
        <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Jamie Reid" autoFocus />
      </div>
      <div className="form-group">
        <label className="form-label">Goal</label>
        <select className="form-input" value={form.goal} onChange={e => set('goal', e.target.value)}>
          <option value="bulk">Bulk</option>
          <option value="cut">Cut</option>
          <option value="maintain">Maintain</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Colour</label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {AVATAR_COLORS.map(c => (
            <div
              key={c}
              onClick={() => set('avatar_color', c)}
              style={{
                width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer',
                border: form.avatar_color === c ? `2px solid white` : '2px solid transparent',
                opacity: form.avatar_color === c ? 1 : 0.6
              }}
            />
          ))}
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Notes (optional)</label>
        <textarea className="form-input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Initial assessment, context, goals..." />
      </div>
      <button className="btn btn-primary btn-full" onClick={save} disabled={saving}>
        {saving ? 'Saving...' : 'Add client'}
      </button>
    </Modal>
  )
}
