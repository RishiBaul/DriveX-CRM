import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const [sRes, cRes, tRes] = await Promise.all([
        fetch('/api/dashboard/stats').then(r => r.json()),
        fetch('/api/customers/?page_size=100').then(r => r.json().catch(() => ({ items: [] }))),
        fetch('/api/tasks/?limit=10').then(r => r.json().catch(() => [])),
      ])
      setStats({ ...sRes, customers: cRes.items || [], tasks: Array.isArray(tRes) ? tRes : [] })
    } catch {} finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  if (loading) return (
    <div className="p-6 space-y-5 animate-pulse">
      <div className="h-7 w-48 bg-slate-100 rounded-lg" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">{[1,2,3,4].map(i => <div key={i} className="h-20 bg-slate-100 rounded-lg" />)}</div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4"><div className="lg:col-span-2 h-72 bg-slate-100 rounded-lg" /><div className="h-72 bg-slate-100 rounded-lg" /></div>
    </div>
  )

  const customers = stats?.customers || []
  const tasks = stats?.tasks || []
  const activities = stats?.recent_activity || []
  const today = new Date().toDateString()

  const todayTasks = tasks.filter(t => t.due_date && new Date(t.due_date).toDateString() === today)
  const pendingTasks = tasks.filter(t => t.status !== 'completed')
  const leads = customers.filter(c => c.status === 'lead')
  const todayLeads = leads.filter(l => {
    const daysSince = Math.floor((Date.now() - new Date(l.created_at).getTime()) / 86400000)
    return daysSince <= 7
  })

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Today at a Glance</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {todayTasks.length} tasks today · {todayLeads.length} new leads this week · {pendingTasks.length} pending tasks
        </p>
      </div>

      {/* Mini KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Tasks Due Today', value: todayTasks.length, sub: `${pendingTasks.length} total pending`, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Leads to Follow Up', value: leads.length, sub: `${todayLeads.length} newly assigned`, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Pending Calls', value: stats?.total_deals || 0, sub: `${activities.length} recent activity`, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Total Customers', value: stats?.total_customers || 0, sub: `${customers.filter(c => c.status === 'active').length} active`, color: 'text-slate-600', bg: 'bg-slate-100' },
        ].map(card => (
          <div key={card.label} className="rounded-lg border border-slate-200 bg-white p-3.5">
            <p className="text-xs text-slate-500">{card.label}</p>
            <p className={`mt-0.5 text-xl font-bold ${card.color}`}>{card.value}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Today's Tasks */}
        <div className="lg:col-span-2 rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-800">Today's Priorities</h2>
            <Link to="/tasks" className="text-xs text-indigo-600 hover:text-indigo-500">View all</Link>
          </div>
          {pendingTasks.length === 0 ? (
            <div className="py-8 text-center">
              <svg className="mx-auto h-8 w-8 text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <p className="text-xs text-slate-400">All caught up! No pending tasks.</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {pendingTasks.slice(0, 6).map((t, i) => (
                <div key={t.id || i} className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-slate-50">
                  <div className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${t.priority === 'high' ? 'bg-rose-400' : t.priority === 'medium' ? 'bg-amber-400' : 'bg-slate-300'}`} />
                  <p className="flex-1 text-xs text-slate-700 truncate">{t.title}</p>
                  {t.due_date && <span className={`text-[10px] ${new Date(t.due_date) < new Date() ? 'text-rose-500' : 'text-slate-400'}`}>{new Date(t.due_date).toLocaleDateString()}</span>}
                </div>
              ))}
            </div>
          )}
          {pendingTasks.length > 6 && <p className="text-[10px] text-slate-400 mt-2">+{pendingTasks.length - 6} more tasks</p>}
        </div>

        {/* Quick Actions */}
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-800 mb-3">Quick Actions</h2>
          <div className="space-y-1.5">
            {[
              { to: '/customers/new', label: 'Add Customer', desc: 'Create a new lead', icon: 'M12 4v16m8-8H4', color: 'text-indigo-600 bg-indigo-50' },
              { to: '/customers?status=lead', label: 'Follow Up Leads', desc: `${leads.length} leads waiting`, icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z', color: 'text-emerald-600 bg-emerald-50' },
              { to: '/tasks', label: 'View Tasks', desc: `${pendingTasks.length} pending`, icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', color: 'text-amber-600 bg-amber-50' },
              { to: '/calls', label: 'Call Logs', desc: 'Recent calls', icon: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z', color: 'text-slate-600 bg-slate-100' },
            ].map(action => (
              <Link key={action.to} to={action.to} className="flex items-center gap-2.5 rounded-md px-2.5 py-2 hover:bg-slate-50 transition-colors">
                <div className={`flex h-7 w-7 items-center justify-center rounded-md ${action.color}`}>
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d={action.icon} /></svg>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-700">{action.label}</p>
                  <p className="text-[10px] text-slate-400">{action.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-2 rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-800">Recent Activity</h2>
            <span className="text-[10px] text-slate-400">{activities.length} events</span>
          </div>
          {activities.length === 0 ? (
            <div className="py-8 text-center">
              <svg className="mx-auto h-8 w-8 text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <p className="text-xs text-slate-400">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {activities.slice(0, 8).map((a, i) => (
                <div key={i} className="flex items-start gap-2.5 px-2 py-1.5 rounded-md hover:bg-slate-50">
                  <div className="h-1.5 w-1.5 rounded-full bg-indigo-300 mt-1.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-600"><span className="font-medium text-slate-800">{a.customer_name}</span> — {a.description}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{new Date(a.created_at).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's Leads */}
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-800">Leads Needing Attention</h2>
            <Link to="/customers?status=lead" className="text-xs text-indigo-600 hover:text-indigo-500">View all</Link>
          </div>
          {leads.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No leads at the moment.</p>
          ) : (
            <div className="space-y-1.5">
              {leads.slice(0, 5).map((c, i) => (
                <Link key={c.id} to={`/customers/${c.id}`} className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-slate-50">
                  <span className="w-5 text-[10px] font-medium text-slate-400">#{i + 1}</span>
                  <p className="flex-1 text-xs text-slate-700 truncate">{c.name}</p>
                  <span className="text-[10px] text-slate-400">{c.fields?.interested_model || '—'}</span>
                </Link>
              ))}
            </div>
          )}
          {leads.length > 5 && <p className="text-[10px] text-slate-400 mt-2">+{leads.length - 5} more leads</p>}
        </div>

      </div>
    </div>
  )
}
