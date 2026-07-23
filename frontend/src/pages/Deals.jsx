import { useCallback, useEffect, useState } from 'react'
import { customersApi, dealsApi } from '../api/client'

const STAGES = [
  { key: 'lead', label: 'Lead', color: 'bg-slate-400' },
  { key: 'qualification', label: 'Qualified', color: 'bg-blue-400' },
  { key: 'proposal', label: 'Proposal', color: 'bg-indigo-400' },
  { key: 'negotiation', label: 'Negotiation', color: 'bg-amber-400' },
  { key: 'closed_won', label: 'Won', color: 'bg-green-500' },
  { key: 'closed_lost', label: 'Lost', color: 'bg-red-400' },
]

const STAGE_ROW = ['lead', 'qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost']

export default function Deals() {
  const [deals, setDeals] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ customer_id: '', title: '', value: '', stage: 'lead', probability: '' })

  const fetchData = useCallback(async () => {
    try {
      const [dRes, cRes] = await Promise.all([
        dealsApi.list({ limit: 200 }),
        customersApi.list({ limit: 200 }),
      ])
      setDeals(dRes.data || [])
      setCustomers(cRes.data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.title || !form.customer_id) return
    try {
      const res = await dealsApi.create({
        customer_id: form.customer_id,
        title: form.title,
        value: parseFloat(form.value) || 0,
        stage: form.stage,
        probability: parseInt(form.probability) || 0,
      })
      setDeals((prev) => [...prev, res.data])
      setShowForm(false)
      setForm({ customer_id: '', title: '', value: '', stage: 'lead', probability: '' })
    } catch {}
  }

  if (loading) return <p className="p-6 text-sm text-gray-500">Loading deals...</p>

  const grouped = {}
  STAGE_ROW.forEach((s) => { grouped[s] = deals.filter((d) => d.stage === s) })

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Deals Pipeline</h1>
        <button onClick={() => setShowForm(!showForm)} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          {showForm ? 'Cancel' : 'Add Deal'}
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="rounded-lg border bg-white p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })} className="rounded-md border border-gray-300 px-2 py-1.5 text-sm">
            <option value="">Select customer</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="text" placeholder="Deal title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-md border border-gray-300 px-2 py-1.5 text-sm" />
          <input type="number" placeholder="Value" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="rounded-md border border-gray-300 px-2 py-1.5 text-sm" />
          <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} className="rounded-md border border-gray-300 px-2 py-1.5 text-sm">
            {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <input type="number" placeholder="Probability %" min="0" max="100" value={form.probability} onChange={(e) => setForm({ ...form, probability: e.target.value })} className="rounded-md border border-gray-300 px-2 py-1.5 text-sm" />
          <button type="submit" className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">Create</button>
        </form>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {STAGES.map((stage) => (
          <div key={stage.key} className="rounded-lg border bg-gray-50">
            <div className={`rounded-t-lg px-4 py-2 ${stage.color} bg-opacity-20`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-900">{stage.label}</span>
                <span className="text-xs font-medium text-gray-500">{grouped[stage.key]?.length || 0}</span>
              </div>
            </div>
            <div className="p-2 space-y-2 min-h-[120px]">
              {(grouped[stage.key] || []).length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">No deals</p>
              ) : (
                grouped[stage.key].map((deal) => (
                  <div key={deal.id} className="rounded-md border bg-white p-3 shadow-sm">
                    <p className="text-sm font-medium text-gray-900">{deal.title}</p>
                    <p className="text-xs text-gray-500">{deal.customer_name || 'Unknown'}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-indigo-600">₹{deal.value?.toLocaleString() || '0'}</span>
                      <span className="text-xs text-gray-400">{deal.probability}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
