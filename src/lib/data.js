import { supabase, isConnected } from './supabase.js'
import { DEMO_CLIENTS } from './demoData.js'

// In-memory store for demo mode edits
let demoClients = JSON.parse(JSON.stringify(DEMO_CLIENTS))

// ─── Clients ────────────────────────────────────────────────────────────────

export async function getClients() {
  if (!isConnected) return { data: demoClients, error: null }
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: true })
  return { data, error }
}

export async function getClient(id) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === id)
    return { data: client || null, error: client ? null : 'Not found' }
  }
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()
  return { data, error }
}

export async function createClient(client) {
  if (!isConnected) {
    const newClient = {
      id: Date.now().toString(),
      ...client,
      weight_logs: [],
      measurements: [],
      workout_logs: [],
      nutrition_logs: [],
      lifestyle_logs: [],
      checkins: [],
    }
    demoClients.push(newClient)
    return { data: newClient, error: null }
  }
  return supabase.from('clients').insert(client).select().single()
}

export async function updateClient(id, updates) {
  if (!isConnected) {
    const idx = demoClients.findIndex(c => c.id === id)
    if (idx >= 0) demoClients[idx] = { ...demoClients[idx], ...updates }
    return { data: demoClients[idx], error: null }
  }
  return supabase.from('clients').update(updates).eq('id', id).select().single()
}

export async function deleteClient(id) {
  if (!isConnected) {
    demoClients = demoClients.filter(c => c.id !== id)
    return { error: null }
  }
  return supabase.from('clients').delete().eq('id', id)
}

// ─── Weight Logs ─────────────────────────────────────────────────────────────

export async function getWeightLogs(clientId, limit = 30) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    return { data: (client?.weight_logs || []).slice(-limit), error: null }
  }
  return supabase
    .from('weight_logs')
    .select('*')
    .eq('client_id', clientId)
    .order('date', { ascending: true })
    .limit(limit)
}

export async function addWeightLog(clientId, log) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    if (client) client.weight_logs.push({ ...log, id: Date.now().toString() })
    return { data: log, error: null }
  }
  return supabase.from('weight_logs').insert({ client_id: clientId, ...log }).select().single()
}

// ─── Workout Logs ─────────────────────────────────────────────────────────────

export async function getWorkoutLogs(clientId, limit = 50) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    return { data: (client?.workout_logs || []).slice(0, limit), error: null }
  }
  return supabase
    .from('workout_logs')
    .select('*')
    .eq('client_id', clientId)
    .order('date', { ascending: false })
    .limit(limit)
}

export async function addWorkoutLog(clientId, log) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    const entry = { ...log, id: Date.now().toString() }
    if (client) client.workout_logs.unshift(entry)
    return { data: entry, error: null }
  }
  return supabase.from('workout_logs').insert({ client_id: clientId, ...log }).select().single()
}

// ─── Nutrition Logs ───────────────────────────────────────────────────────────

export async function getNutritionLogs(clientId, limit = 30) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    return { data: (client?.nutrition_logs || []).slice(-limit), error: null }
  }
  return supabase
    .from('nutrition_logs')
    .select('*')
    .eq('client_id', clientId)
    .order('date', { ascending: true })
    .limit(limit)
}

export async function addNutritionLog(clientId, log) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    if (client) client.nutrition_logs.push({ ...log, id: Date.now().toString() })
    return { data: log, error: null }
  }
  return supabase.from('nutrition_logs').insert({ client_id: clientId, ...log }).select().single()
}

// ─── Lifestyle Logs ───────────────────────────────────────────────────────────

export async function getLifestyleLogs(clientId, limit = 30) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    return { data: (client?.lifestyle_logs || []).slice(-limit), error: null }
  }
  return supabase
    .from('lifestyle_logs')
    .select('*')
    .eq('client_id', clientId)
    .order('date', { ascending: true })
    .limit(limit)
}

export async function addLifestyleLog(clientId, log) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    if (client) client.lifestyle_logs.push({ ...log, id: Date.now().toString() })
    return { data: log, error: null }
  }
  return supabase.from('lifestyle_logs').insert({ client_id: clientId, ...log }).select().single()
}

// ─── Check-ins ─────────────────────────────────────────────────────────────

export async function getCheckins(clientId, limit = 20) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    return { data: (client?.checkins || []).slice(0, limit), error: null }
  }
  return supabase
    .from('checkins')
    .select('*')
    .eq('client_id', clientId)
    .order('date', { ascending: false })
    .limit(limit)
}

export async function addCheckin(clientId, checkin, photoFile = null) {
  let photo_url = null

  if (photoFile && isConnected) {
    const filename = `${clientId}/${Date.now()}_${photoFile.name}`
    const { data: uploadData } = await supabase.storage
      .from('checkin-photos')
      .upload(filename, photoFile)
    if (uploadData) {
      const { data: urlData } = supabase.storage
        .from('checkin-photos')
        .getPublicUrl(filename)
      photo_url = urlData?.publicUrl || null
    }
  }

  const entry = { ...checkin, photo_url }

  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    const newEntry = { ...entry, id: Date.now().toString() }
    if (client) client.checkins.unshift(newEntry)
    return { data: newEntry, error: null }
  }
  return supabase.from('checkins').insert({ client_id: clientId, ...entry }).select().single()
}

// ─── Measurements ─────────────────────────────────────────────────────────────

export async function getMeasurements(clientId) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    return { data: (client?.measurements || []), error: null }
  }
  return supabase
    .from('measurements')
    .select('*')
    .eq('client_id', clientId)
    .order('date', { ascending: false })
    .limit(10)
}

export async function addMeasurement(clientId, measurement) {
  if (!isConnected) {
    const client = demoClients.find(c => c.id === clientId)
    const entry = { ...measurement, id: Date.now().toString() }
    if (client) client.measurements = [entry, ...(client.measurements || [])]
    return { data: entry, error: null }
  }
  return supabase.from('measurements').insert({ client_id: clientId, ...measurement }).select().single()
}

// ─── Export CSV ───────────────────────────────────────────────────────────────

export function exportClientCSV(client) {
  const rows = [
    ['Date', 'Weight (kg)', 'Body Fat %', 'Calories', 'Protein (g)', 'Sleep (hrs)', 'Steps'],
  ]

  const wLogs = client.weight_logs || []
  const nLogs = client.nutrition_logs || []
  const lLogs = client.lifestyle_logs || []

  const dates = [...new Set([
    ...wLogs.map(l => l.date),
    ...nLogs.map(l => l.date),
    ...lLogs.map(l => l.date),
  ])].sort()

  dates.forEach(date => {
    const w = wLogs.find(l => l.date === date)
    const n = nLogs.find(l => l.date === date)
    const l = lLogs.find(l => l.date === date)
    rows.push([
      date,
      w?.weight_kg ?? '',
      w?.body_fat_pct ?? '',
      n?.calories ?? '',
      n?.protein_g ?? '',
      l?.sleep_hours ?? '',
      l?.steps ?? '',
    ])
  })

  const csv = rows.map(r => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${client.name.replace(/\s+/g, '_')}_data.csv`
  a.click()
  URL.revokeObjectURL(url)
}
