export default function InsightList({ insights }) {
  const colors = { green: '#22c55e', red: '#ef4444', amber: '#f59e0b' }
  return (
    <div>
      {insights.map((ins, i) => (
        <div key={i} className="insight-item" style={{ background: colors[ins.type] + '0a' }}>
          <div className="insight-icon" style={{ background: colors[ins.type] + '22', color: colors[ins.type] }}>
            {ins.icon}
          </div>
          <div className="insight-text">
            <div className="insight-title">{ins.title}</div>
            <div className="insight-sub">{ins.sub}</div>
          </div>
        </div>
      ))}
      {insights.length === 0 && (
        <div className="empty-state">Log more data to see insights</div>
      )}
    </div>
  )
}
