import { useCallback, useEffect, useState } from 'react'

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, customersRes] = await Promise.all([
        fetch('/api/dashboard/stats').then(r => r.json()),
        fetch('/api/customers/?page_size=100').then(r => r.json()),
      ])
      setData({ stats: statsRes, customers: customersRes.items || [] })
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  if (loading) return (
    <div className="p-6 space-y-6 animate-pulse">
      <div className="h-7 w-40 bg-gray-200 rounded-lg" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1,2,3,4].map(i => <div key={i} className="h-64 bg-gray-100 rounded-xl" />)}
      </div>
    </div>
  )

  const stats = data?.stats || {}
  const customers = data?.customers || []

  const statusCounts = { active: 0, lead: 0, inactive: 0, churned: 0 }
  customers.forEach(c => { if (statusCounts[c.status] !== undefined) statusCounts[c.status]++ })
  const totalCust = customers.length || 1

  const stageColors = { lead: '#94a3b8', qualification: '#818cf8', proposal: '#6366f1', negotiation: '#f59e0b', closed_won: '#10b981', closed_lost: '#f43f5e' }
  const statusColors = { active: '#10b981', lead: '#6366f1', inactive: '#94a3b8', churned: '#f43f5e' }

  const Bar = ({ label, value, max, color, format }) => (
    <div className="flex items-center gap-3">
      <span className="w-28 text-xs text-gray-600 text-right flex-shrink-0">{label}</span>
      <div className="flex-1 h-5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500`} style={{ width: `${Math.max((value / max) * 100, 2)}%`, backgroundColor: color }} />
      </div>
      <span className="w-16 text-xs text-gray-700 font-medium">{format ? format(value) : value}</span>
    </div>
  )

  const Donut = ({ segments, size = 120 }) => {
    const total = segments.reduce((s, x) => s + x.value, 0) || 1
    let offset = 0
    const r = 50, cx = 60, cy = 60, circ = 2 * Math.PI * r
    return (
      <svg width={size} height={size} viewBox="0 0 120 120">
        {segments.map((seg, i) => {
          const pct = seg.value / total
          const len = pct * circ
          const dash = `${len} ${circ - len}`
          const o = offset
          offset += len
          return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={seg.color} strokeWidth={18} strokeDasharray={dash} strokeDashoffset={-o} transform={`rotate(-90 ${cx} ${cy})`} />
        })}
        <text x={cx} y={cy - 4} textAnchor="middle" className="text-xs font-bold fill-gray-900" fontSize="14">{total}</text>
        <text x={cx} y={cy + 10} textAnchor="middle" className="text-[9px] fill-gray-400" fontSize="9">Total</text>
      </svg>
    )
  }

  const stages = stats.deals_by_stage || []
  const maxStage = Math.max(...stages.map(s => s.count), 1)
  const stageLabels = { lead: 'Lead', qualification: 'Qualified', proposal: 'Proposal', negotiation: 'Negotiation', closed_won: 'Won', closed_lost: 'Lost' }

  const recentFromStats = stats.recent_activity || []

  const topCustomers = [...customers]
    .sort((a, b) => (b.notes_count || 0) - (a.notes_count || 0))
    .slice(0, 5)

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-bold text-gray-900">Analytics</h1>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Total Customers</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{stats.total_customers || 0}</p>
        </div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Active Leads</p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">{statusCounts.lead + statusCounts.active}</p>
        </div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Total Deals</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{stats.total_deals || 0}</p>
        </div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Deals Value</p>
          <p className="mt-1 text-2xl font-bold text-green-600">₹{(stats.deals_value || 0).toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Deals Pipeline Chart */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Deals Pipeline</h2>
          {stages.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No deals created yet.</p>
          ) : (
            <div className="space-y-2.5">
              {stages.map(s => (
                <Bar key={s.stage} label={stageLabels[s.stage] || s.stage} value={s.count} max={maxStage} color={stageColors[s.stage] || '#94a3b8'} />
              ))}
            </div>
          )}
          {stages.length > 0 && (
            <div className="mt-4 pt-3 border-t text-xs text-gray-500 flex justify-between">
              <span>Total deals: {stats.total_deals}</span>
              <span>Total value: ₹{stats.deals_value?.toLocaleString()}</span>
            </div>
          )}
        </div>

        {/* Customer Distribution */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Customer Distribution</h2>
          <div className="flex items-center gap-8">
            <Donut segments={Object.entries(statusCounts).filter(([,v]) => v > 0).map(([k, v]) => ({ label: k, value: v, color: statusColors[k] }))} />
            <div className="space-y-2">
              {Object.entries(statusCounts).filter(([,v]) => v > 0).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: statusColors[k] }} />
                  <span className="text-gray-600 capitalize w-16">{k}</span>
                  <span className="text-gray-900 font-medium">{v}</span>
                  <span className="text-gray-400">({Math.round((v / totalCust) * 100)}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Activity Overview</h2>
          {recentFromStats.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No activity recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentFromStats.slice(0, 8).map((a, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="h-2 w-2 rounded-full bg-indigo-400 mt-1 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-gray-700"><span className="font-medium text-gray-900">{a.customer_name}</span> — {a.description}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{new Date(a.created_at).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Customers */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Top Customers by Activity</h2>
          {topCustomers.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No customer data available.</p>
          ) : (
            <div className="space-y-2.5">
              {topCustomers.map((c, i) => (
                <div key={c.id} className="flex items-center gap-3">
                  <span className="w-5 text-xs font-bold text-gray-400 text-center">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">{c.name}</p>
                    <p className="text-[10px] text-gray-400">{c.fields?.interested_model || '—'} · {c.notes_count} notes</p>
                  </div>
                  <span className={`inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-medium ${c.status === 'active' ? 'bg-green-50 text-green-700' : c.status === 'lead' ? 'bg-blue-50 text-blue-700' : 'bg-gray-50 text-gray-600'}`}>{c.status}</span>
                </div>
              ))}
            </div>
          )}
          {topCustomers.length > 0 && (
            <div className="mt-3 pt-3 border-t text-[10px] text-gray-400 flex justify-between">
              <span>Total notes: {stats.total_notes}</span>
              <span>Conversion rate: {totalCust > 0 ? Math.round((statusCounts.active / totalCust) * 100) : 0}% active</span>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
