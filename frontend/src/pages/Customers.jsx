import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { bikesApi, customersApi } from '../api/client'
import Modal from '../components/Modal'

const STATUS_BADGES = {
  active: 'bg-green-50 text-green-700 ring-green-600/20',
  inactive: 'bg-gray-50 text-gray-600 ring-gray-500/20',
  lead: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  churned: 'bg-red-50 text-red-700 ring-red-600/20',
}
const STAGES = ['', 'lead', 'qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost']

export default function Customers() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, page_size: 20, total_pages: 1 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('')
  const [interestFilter, setInterestFilter] = useState('')
  const [stockSearch, setStockSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState([])
  const navigate = useNavigate()
  const [importing, setImporting] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showExtra, setShowExtra] = useState(false)
  const [stockBikes, setStockBikes] = useState([])
  const [users, setUsers] = useState([])
  const fileRef = useRef(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', status: 'lead', address: '', interested_model: '', quoted_price: '', customer_asking_price: '', assigned_to: '', is_custom_request: false, custom_bike_desc: '' })
  const [allModels, setAllModels] = useState([])

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, page_size: 20 }
      if (search) params.search = search
      if (statusFilter) params.status = statusFilter
      if (stageFilter) params.stage = stageFilter
      if (interestFilter) params.interested_model = interestFilter
      if (stockSearch) params.stock_search = stockSearch
      const res = await customersApi.list(params)
      setData(res.data)
    } finally { setLoading(false) }
  }, [page, search, statusFilter, stageFilter, interestFilter, stockSearch])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])
  useEffect(() => { setPage(1) }, [search, statusFilter, stageFilter, interestFilter, stockSearch])

  useEffect(() => {
    if (showModal) {
      fetch('/api/bikes/stock?limit=200').then(r => r.json()).then(d => {
        setStockBikes(d.items || [])
        setAllModels([...new Set((d.items || []).map(i => `${i.bike_brand} ${i.bike_model}`))])
      }).catch(() => {})
      fetch('/api/users/').then(r => r.json()).then(setUsers).catch(() => {})
    }
  }, [showModal])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email) return alert('Name and email are required')
    const model = form.is_custom_request ? (form.custom_bike_desc || 'Custom Request') : form.interested_model
    try {
      await customersApi.create({
        name: form.name, email: form.email, phone: form.phone || null,
        company: form.company || null, status: form.status,
        assigned_to: form.assigned_to || null,
        fields: {
          address: form.address, interested_model: model,
          is_custom_request: form.is_custom_request,
          quoted_price: form.quoted_price ? parseFloat(form.quoted_price) : null,
          customer_asking_price: form.customer_asking_price ? parseFloat(form.customer_asking_price) : null,
        },
      })
      setShowModal(false)
      setForm({ name: '', email: '', phone: '', company: '', status: 'lead', address: '', interested_model: '', quoted_price: '', customer_asking_price: '', assigned_to: '', is_custom_request: false, custom_bike_desc: '' })
      setShowExtra(false)
      fetchCustomers()
    } catch (err) { alert(err.response?.data?.detail || 'Failed to create') }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return
    try { await customersApi.delete(id); fetchCustomers() }
    catch { alert('Failed to delete') }
  }

  const handleExport = async () => {
    try {
      const res = await customersApi.exportCsv()
      const blob = new Blob([res.data], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = 'customers.csv'; a.click()
      URL.revokeObjectURL(url)
    } catch { alert('Export failed') }
  }

  const handleImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImporting(true)
    try {
      const res = await customersApi.importCsv(file)
      alert(`Imported ${res.data.imported} customers.${res.data.errors?.length ? ` Errors: ${res.data.errors.join(', ')}` : ''}`)
      fetchCustomers()
    } catch { alert('Import failed') }
    setImporting(false); e.target.value = ''
  }

  const toggleAll = () => {
    if (selected.length === data.items.length) setSelected([])
    else setSelected(data.items.map(i => i.id))
  }
  const toggleOne = (id) => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-0.5">{data.total} customers</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="rounded-lg border bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-1.5">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>Export
          </button>
          <input ref={fileRef} type="file" accept=".csv" onChange={handleImport} className="hidden" />
          <button onClick={() => fileRef.current?.click()} disabled={importing} className="rounded-lg border bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-1.5">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>{importing ? 'Importing...' : 'Import'}
          </button>
          <button onClick={() => setShowModal(true)} className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 flex items-center gap-1.5">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>Add Customer
          </button>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, company..." className="block w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="lead">Lead</option>
          <option value="churned">Churned</option>
        </select>
        <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
          <option value="">All Stages</option>
          <option value="lead">Lead</option>
          <option value="qualification">Qualified</option>
          <option value="proposal">Proposal</option>
          <option value="negotiation">Negotiation</option>
          <option value="closed_won">Won</option>
          <option value="closed_lost">Lost</option>
        </select>
        <input type="text" value={interestFilter} onChange={(e) => setInterestFilter(e.target.value)} placeholder="Bike model..." className="w-36 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
        <input type="text" value={stockSearch} onChange={(e) => setStockSearch(e.target.value)} placeholder="VIN / Reg no..." className="w-36 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
        {selected.length > 0 && <span className="text-sm text-gray-500">{selected.length} selected</span>}
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full divide-y divide-gray-100">
          <thead>
            <tr className="bg-gray-50/80">
              <th className="w-8 px-3 py-2"><input type="checkbox" checked={selected.length === data.items.length && data.items.length > 0} onChange={toggleAll} className="h-3.5 w-3.5 rounded border-gray-300 text-indigo-600" /></th>
              <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500">Name</th>
              <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500">Status</th>
              <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500">Interest</th>
              <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500">Quoted</th>
              <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500">Assigned</th>
              <th className="px-3 py-2 text-right text-[10px] font-semibold uppercase tracking-wider text-gray-500">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={7} className="px-3 py-10 text-center text-xs text-gray-400">Loading...</td></tr>
            ) : data.items.length === 0 ? (
              <tr><td colSpan={7} className="px-3 py-14 text-center">
                <svg className="mx-auto h-10 w-10 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" /></svg>
                <p className="text-xs font-medium text-gray-900">No customers found</p>
                <p className="text-xs text-gray-500 mt-1">Add your first customer to get started.</p>
                <button onClick={() => setShowModal(true)} className="mt-3 inline-flex items-center rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">Add Customer</button>
              </td></tr>
            ) : data.items.map((customer) => (
              <tr key={customer.id} onClick={() => navigate(`/customers/${customer.id}`)} className="hover:bg-gray-50/50 transition-colors cursor-pointer">
                <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={selected.includes(customer.id)} onChange={() => toggleOne(customer.id)} className="h-3.5 w-3.5 rounded border-gray-300 text-indigo-600" /></td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-indigo-600">{customer.name}</span>
                    {customer.fields?.is_custom_request && <span className="text-[9px] bg-amber-100 text-amber-700 rounded-full px-1 py-0.5 font-medium">Custom</span>}
                  </div>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium ring-1 ring-inset ${STATUS_BADGES[customer.status] || STATUS_BADGES.inactive}`}>{customer.status}</span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-600">{customer.fields?.interested_model || '—'}</td>
                <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-600">{customer.fields?.quoted_price ? `₹${customer.fields.quoted_price}` : '—'}</td>
                <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-600">{customer.assigned_to_name || '—'}</td>
                <td className="px-3 py-2 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                  {customer.phone && <button onClick={() => alert(`Calling ${customer.phone}...`)} className="text-green-600 hover:text-green-700 text-xs font-medium" title={`Call ${customer.phone}`}>
                    <svg className="h-3.5 w-3.5 inline mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    Call
                  </button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.total_pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">Page {data.page} of {data.total_pages}</p>
          <div className="flex gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="rounded-lg border px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Previous</button>
            <button onClick={() => setPage(p => Math.min(data.total_pages, p + 1))} disabled={page >= data.total_pages} className="rounded-lg border px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Next</button>
          </div>
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => { setShowModal(false); setShowExtra(false) }} title="Add New Customer">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
              <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Company</label>
              <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                <option value="lead">Lead</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="churned">Churned</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Assign To</label>
              <select value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                <option value="">Unassigned</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Address</label>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Full address" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="customReq" checked={form.is_custom_request} onChange={(e) => setForm({ ...form, is_custom_request: e.target.checked })} className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
            <label htmlFor="customReq" className="text-xs font-medium text-gray-700">Custom bike request (not in stock)</label>
          </div>

          <button type="button" onClick={() => setShowExtra(!showExtra)} className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-500">
            <svg className={`h-3.5 w-3.5 transition-transform ${showExtra ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            {showExtra ? 'Hide' : 'Show'} pricing & bike details
          </button>

          {showExtra && (
            <div className="space-y-3 pl-3 border-l-2 border-indigo-100">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    {form.is_custom_request ? 'Custom Bike Description' : 'Interested Bike (from stock)'}
                  </label>
                  {form.is_custom_request ? (
                    <input type="text" value={form.custom_bike_desc} onChange={(e) => setForm({ ...form, custom_bike_desc: e.target.value })} placeholder="Describe the bike the customer wants..." className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                  ) : (
                    <select value={form.interested_model} onChange={(e) => setForm({ ...form, interested_model: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                      <option value="">Select from stock...</option>
                      {stockBikes.map((s) => <option key={s.id} value={`${s.bike_brand} ${s.bike_model}`}>{s.bike_brand} {s.bike_model} ({s.condition}, {s.owner_number}, {s.km_driven?.toLocaleString()}km)</option>)}
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Quoted Price (₹)</label>
                  <input type="number" value={form.quoted_price} onChange={(e) => setForm({ ...form, quoted_price: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Customer Asking (₹)</label>
                  <input type="number" value={form.customer_asking_price} onChange={(e) => setForm({ ...form, customer_asking_price: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => { setShowModal(false); setShowExtra(false) }} className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Create Customer</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
