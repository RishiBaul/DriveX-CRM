import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { customersApi, notesApi } from '../api/client'
import AIPanel from '../components/AIPanel'
import Timeline from '../components/Timeline'
import NoteList from '../components/NoteList'

const STATUS_OPTIONS = ['active', 'inactive', 'lead', 'churned']

export default function CustomerDetail() {
  const { id } = useParams()
  const [customer, setCustomer] = useState(null)
  const [notes, setNotes] = useState([])
  const [timeline, setTimeline] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [stock, setStock] = useState([])
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const [customerRes, notesRes, timelineRes] = await Promise.all([
        customersApi.get(id),
        notesApi.list(id),
        customersApi.timeline(id),
      ])
      setCustomer(customerRes.data)
      setNotes(notesRes.data)
      setTimeline(timelineRes.data)
    } catch {
      setCustomer(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetchData() }, [fetchData])

  const startEdit = () => {
    fetch('/api/users/').then(r => r.json()).then(setUsers).catch(() => {})
    setForm({
      name: customer.name, email: customer.email, phone: customer.phone || '',
      company: customer.company || '', status: customer.status,
      address: customer.fields?.address || '', interested_model: customer.fields?.interested_model || '',
      quoted_price: customer.fields?.quoted_price || '', customer_asking_price: customer.fields?.customer_asking_price || '',
      assigned_to: customer.assigned_to || '',
    })
    setEditing(true)
  }

  const cancelEdit = () => setEditing(false)

  const saveEdit = async () => {
    setSaving(true)
    try {
      const user = JSON.parse(localStorage.getItem('drivex_user') || '{}')
      await customersApi.update(id, {
        name: form.name, email: form.email, phone: form.phone || null,
        company: form.company || null, status: form.status,
        assigned_to: form.assigned_to || null,
        fields: {
          address: form.address, interested_model: form.interested_model,
          quoted_price: form.quoted_price ? parseFloat(form.quoted_price) : null,
          customer_asking_price: form.customer_asking_price ? parseFloat(form.customer_asking_price) : null,
        },
      }, { params: { user_id: user.id || '' } })
      setEditing(false)
      fetchData()
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const handleCall = async () => {
    if (!customer.phone) return alert('No phone number available')
    try {
      await fetch('/api/calls/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: '00000000-0000-0000-0000-000000000001',
          caller_number: 'YOUR_NUMBER',
          receiver_number: customer.phone,
          customer_id: customer.id,
          direction: 'outbound',
        }),
      })
      alert(`Call initiated to ${customer.phone}`)
    } catch { alert('Call failed') }
  }

  useEffect(() => {
    if (customer?.fields?.interested_model) {
      fetch(`/api/bikes/stock/match?model=${encodeURIComponent(customer.fields.interested_model)}`)
        .then(r => r.json()).then(setStock).catch(() => {})
    }
  }, [customer?.fields?.interested_model])

  if (loading) return <div className="flex h-full items-center justify-center"><p className="text-sm text-gray-500">Loading...</p></div>
  if (!customer) return <div className="flex h-full items-center justify-center"><p className="text-gray-500">Customer not found.</p></div>

  const Inp = ({ label, editKey, type }) => (
    editing ? (
      editKey === 'status' ? (
        <select value={form[editKey] || ''} onChange={(e) => setForm(f => ({ ...f, [editKey]: e.target.value }))} className="mt-0.5 w-full rounded-lg border border-gray-300 px-2 py-1 text-sm">{STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}</select>
      ) : (
        <input type={type || 'text'} value={form[editKey] || ''} onChange={(e) => setForm(f => ({ ...f, [editKey]: e.target.value }))} className="mt-0.5 w-full rounded-lg border border-gray-300 px-2 py-1 text-sm" />
      )
    ) : null
  )

  return (
    <div className="flex h-full min-h-0">
      {/* Left — Customer Info */}
      <div className="w-72 flex-shrink-0 border-r bg-white overflow-y-auto flex flex-col">
        <div className="p-5 space-y-5 flex-1">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-base font-bold text-white">{customer.name.charAt(0)}</div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">{customer.name}</h2>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${customer.status === 'active' ? 'bg-green-50 text-green-700' : customer.status === 'lead' ? 'bg-blue-50 text-blue-700' : 'bg-gray-50 text-gray-600'}`}>{customer.status}</span>
              </div>
            </div>
          </div>
          <div className="space-y-3 text-sm">
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Email</p>{editing ? <Inp editKey="email" /> : <p className="mt-0.5 text-gray-900 text-sm">{customer.email}</p>}</div>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Phone</p>{editing ? <Inp editKey="phone" /> : <p className="mt-0.5 text-gray-900 text-sm">{customer.phone || '—'}</p>}</div>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Company</p>{editing ? <Inp editKey="company" /> : <p className="mt-0.5 text-gray-900 text-sm">{customer.company || '—'}</p>}</div>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Address</p>{editing ? <Inp editKey="address" /> : <p className="mt-0.5 text-gray-900 text-sm">{customer.fields?.address || '—'}</p>}</div>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Interested In</p>{editing ? <Inp editKey="interested_model" /> : <p className="mt-0.5 text-gray-900 text-sm font-medium text-indigo-600">{customer.fields?.interested_model || '—'}</p>}</div>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Quoted Price</p>{editing ? <Inp editKey="quoted_price" type="number" /> : <p className="mt-0.5 text-gray-900 text-sm">{customer.fields?.quoted_price ? `₹${customer.fields.quoted_price}` : '—'}</p>}</div>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Customer Asking</p>
              {editing ? <Inp editKey="customer_asking_price" type="number" /> : (
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-gray-900 text-sm">{customer.fields?.customer_asking_price ? `₹${customer.fields.customer_asking_price}` : '—'}</p>
                  {customer.fields?.customer_asking_price && customer.fields?.quoted_price && (
                    (() => { const a = customer.fields.customer_asking_price; const q = customer.fields.quoted_price; const d = ((a - q) / q) * 100; return d <= 0 ? <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500" title="Within range" /> : d <= 10 ? <span className="inline-block h-2.5 w-2.5 rounded-full bg-yellow-500" title="Up to 10% above" /> : <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-500" title="More than 10% above" />; })()
                  )}
                </div>
              )}
            </div>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Status</p>{editing ? <Inp editKey="status" /> : <p className="mt-0.5 text-gray-900 text-sm capitalize">{customer.status}</p>}</div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Assigned To</p>
              {editing ? (
                <select value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} className="mt-0.5 w-full rounded-lg border border-gray-300 px-2 py-1 text-sm">
                  <option value="">Unassigned</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
                </select>
              ) : (
                <p className="mt-0.5 text-gray-900 text-sm">{customer.assigned_to_name || 'Unassigned'}</p>
              )}
            </div>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Created</p><p className="mt-0.5 text-gray-900 text-sm">{new Date(customer.created_at).toLocaleDateString()}</p></div>
          </div>
          <div className="space-y-2">
            {editing ? (
              <div className="flex gap-2">
                <button onClick={cancelEdit} className="flex-1 rounded-lg border px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
                <button onClick={saveEdit} disabled={saving} className="flex-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button onClick={startEdit} className="flex-1 rounded-lg border px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50">Edit</button>
                <button onClick={handleCall} className="flex-1 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 flex items-center justify-center gap-1.5">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  Call
                </button>
              </div>
            )}
          </div>
          {/* Matched Stock Info */}
          {stock.length > 0 && (
            <div className="border-t pt-4 space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Matched Bike Stock</p>
              {stock.map(s => (
                <div key={s.id} className="rounded-lg border bg-gray-50 p-3 text-xs space-y-1">
                  <p className="font-medium text-gray-900">{s.bike_brand} {s.bike_model}</p>
                  <p className="text-gray-500">Condition: {s.condition} · {s.owner_number} owner · {s.km_driven?.toLocaleString()} km</p>
                  <p className="text-gray-500">Price: ₹{s.price?.toLocaleString()} (₹{s.min_price?.toLocaleString()} – ₹{s.max_price?.toLocaleString()})</p>
                  {s.color && <p className="text-gray-500">Color: {s.color}</p>}
                  {s.registration && <p className="text-gray-500">Reg: {s.registration}</p>}
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${s.status === 'available' ? 'bg-green-50 text-green-700' : s.status === 'reserved' ? 'bg-amber-50 text-amber-700' : 'bg-gray-50 text-gray-600'}`}>{s.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Middle — Timeline */}
      <div className="flex-1 overflow-y-auto p-5 min-h-0">
        <Timeline timeline={timeline} />
      </div>

      {/* Right — Notes + AI */}
      <div className="w-96 flex-shrink-0 border-l bg-white overflow-y-auto flex flex-col min-h-0">
        <div className="p-4 border-b flex-1 flex flex-col"><NoteList customerId={customer.id} notes={notes} onUpdate={fetchData} /></div>
        <div className="p-4 flex-shrink-0"><AIPanel customer={customer} notes={notes} /></div>
      </div>
    </div>
  )
}
