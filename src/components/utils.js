export function initials(name) {
  return name.split(' ').map(x => x[0]).join('').toUpperCase().slice(0, 2)
}

export function avatarStyle(color) {
  return { background: color + '22', color }
}

export function weightTrend(logs) {
  if (!logs || logs.length < 2) return 'flat'
  const last = logs[logs.length - 1]?.weight_kg
  const prev = logs[logs.length - 2]?.weight_kg
  if (!last || !prev) return 'flat'
  const diff = last - prev
  if (Math.abs(diff) < 0.1) return 'flat'
  return diff > 0 ? 'up' : 'down'
}

export function isOnTrack(trend, goal) {
  return (trend === 'up' && goal === 'bulk') ||
    (trend === 'down' && goal === 'cut') ||
    (trend === 'flat' && goal === 'maintain')
}

export function avg(arr, key) {
  if (!arr || !arr.length) return 0
  const vals = arr.map(x => key ? x[key] : x).filter(Boolean)
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
}

export function formatDate(dateStr) {
  if (!dateStr) return '–'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export function generateInsights(client) {
  const insights = []
  const wLogs = client.weight_logs || []
  const nLogs = client.nutrition_logs || []
  const lLogs = client.lifestyle_logs || []
  const workouts = client.workout_logs || []

  const trend = weightTrend(wLogs)
  const onTrack = isOnTrack(trend, client.goal)
  const icons = { up: '↑', down: '↓', flat: '→' }

  if (onTrack) {
    insights.push({ type: 'green', icon: '✓', title: `Weight trending correctly for ${client.goal} goal`, sub: `${icons[trend]} ${wLogs[wLogs.length - 1]?.weight_kg}kg – moving as planned` })
  } else if (trend !== 'flat') {
    insights.push({ type: 'red', icon: '!', title: 'Weight going the wrong direction', sub: `Review nutrition adherence and calorie targets` })
  }

  if (nLogs.length >= 5) {
    const cals = nLogs.map(l => l.calories).filter(Boolean)
    const maxCal = Math.max(...cals)
    const minCal = Math.min(...cals)
    if (maxCal - minCal > 400) {
      insights.push({ type: 'amber', icon: '~', title: 'Calorie intake is inconsistent', sub: `Ranging ${minCal}–${maxCal} kcal – aim for tighter day-to-day consistency` })
    } else {
      insights.push({ type: 'green', icon: '✓', title: 'Calories are consistent', sub: `Ranging ${minCal}–${maxCal} kcal across the week` })
    }
  }

  const pbs = workouts.filter(w => w.is_pb)
  if (pbs.length > 0) {
    insights.push({ type: 'green', icon: '★', title: `${pbs.length} personal best${pbs.length > 1 ? 's' : ''} logged recently`, sub: `Strength is progressing well` })
  }

  if (lLogs.length >= 3) {
    const avgSleep = avg(lLogs, 'sleep_hours')
    if (avgSleep < 7) {
      insights.push({ type: 'red', icon: '!', title: 'Average sleep below 7 hours', sub: `${avgSleep.toFixed(1)} hrs avg – poor sleep impacts recovery and progress` })
    } else {
      insights.push({ type: 'green', icon: '✓', title: 'Sleep quality looks solid', sub: `${avgSleep.toFixed(1)} hrs avg – keep it consistent` })
    }
  }

  const avgSteps = avg(lLogs, 'steps')
  if (avgSteps && avgSteps < 6000) {
    insights.push({ type: 'amber', icon: '~', title: 'Low daily steps detected', sub: `${Math.round(avgSteps).toLocaleString()} avg – NEAT may be affecting progress` })
  }

  return insights
}

export const AVATAR_COLORS = [
  '#6c63ff', '#22c55e', '#3b82f6', '#f59e0b', '#14b8a6', '#ec4899', '#f97316', '#a855f7'
]
