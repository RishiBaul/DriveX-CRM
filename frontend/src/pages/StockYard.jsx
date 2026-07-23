import { useCallback, useEffect, useState } from 'react'
import { bikesApi, stockApi } from '../api/client'
import Modal from '../components/Modal'

export default function StockYard() {
  const [stock, setStock] = useState([])
  const [total, setTotal] = useState(0)
  const [bikes, setBikes] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ bike_id: '', vin: '', registration: '', price: '', min_price: '', max_price: '', status: 'available', condition: 'new', owner_number: '1st', km_driven: '', color: '', notes: '' })

  const fetchStock = useCallback(async () => {
    setLoading(true)
    try {
      const [sRes, bRes] = await Promise.all([stockApi.list(), bikesApi.list()])
      setStock(sRes.data.items || [])
      setTotal(sRes.data.total || 0)
      setBikes(bRes.data || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchStock() }, [fetchStock])

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!form.bike_id) return alert('Select a bike')
    try {
      await stockApi.create({
        ...form,
        price: parseFloat(form.price) || 0,
        min_price: parseFloat(form.min_price) || 0,
        max_price: parseFloat(form.max_price) || 0,
        km_driven: parseFloat(form.km_driven) || 0, owner_number: form.owner_number || '1st',
        vin: form.vin || null, registration: form.registration || null,
        color: form.color || null, notes: form.notes || null,
      })
      setShowForm(false)
      setForm({ bike_id: '', vin: '', registration: '', price: '', min_price: '', max_price: '', status: 'available', condition: 'new', owner_number: '1st', km_driven: '', color: '', notes: '' })
      fetchStock()
    } catch { alert('Failed to add stock') }
  }

  const STATUS_BADGES = {
    available: 'bg-green-50 text-green-700',
    sold: 'bg-blue-50 text-blue-700',
    reserved: 'bg-amber-50 text-amber-700',
    in_service: 'bg-purple-50 text-purple-700',
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Stock Yard</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} bikes in stock</p>
        </div>
        <button onClick={() => setShowForm(true)} className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 flex items-center gap-1.5">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>Add to Stock
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><svg className="h-6 w-6 animate-spin text-indigo-600" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg></div>
      ) : stock.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-16 text-center">
          <svg className="mx-auto h-10 w-10 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
          <p className="text-sm font-medium text-gray-900">Stock yard is empty</p>
          <p className="text-sm text-gray-500 mt-1">Add bikes to your stock yard.</p>
          <button onClick={() => setShowForm(true)} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Add Bike</button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stock.map((item) => (
            <div key={item.id} className="rounded-xl border bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{item.bike_brand} {item.bike_model}</p>
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium mt-1 ${STATUS_BADGES[item.status] || 'bg-gray-50 text-gray-600'}`}>{item.status}</span>
                </div>
                <p className="text-sm font-bold text-indigo-600">₹{item.price?.toLocaleString()}</p>
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Range: ₹{item.min_price?.toLocaleString()} – ₹{item.max_price?.toLocaleString()}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 mt-2">
                <span>Condition: {item.condition}</span>
                <span>{item.owner_number} owner</span>
                {item.km_driven > 0 && <span>KM: {item.km_driven.toLocaleString()}</span>}
                {item.color && <span>Color: {item.color}</span>}
                {item.vin && <span>VIN: {item.vin}</span>}
                {item.registration && <span>Reg: {item.registration}</span>}
              </div>
              <p className="text-[10px] text-gray-400 mt-1">Added {new Date(item.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Add Bike to Stock">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Bike Model *</label>
              <select value={form.bike_id} onChange={(e) => setForm({ ...form, bike_id: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required>
                <option value="">Select bike...</option>
                {bikes.map((b) => <option key={b.id} value={b.id}>{b.brand} {b.model}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Selling Price (₹)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Min Agreed Price (₹)</label>
              <input type="number" value={form.min_price} onChange={(e) => setForm({ ...form, min_price: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Max Agreed Price (₹)</label>
              <input type="number" value={form.max_price} onChange={(e) => setForm({ ...form, max_price: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
                <option value="in_service">In Service</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">VIN</label>
              <input type="text" value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Registration</label>
              <input type="text" value={form.registration} onChange={(e) => setForm({ ...form, registration: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Color</label>
              <input type="text" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Condition</label>
              <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                <option value="new">New</option>
                <option value="used">Used</option>
                <option value="certified">Certified Pre-owned</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Owner Number</label>
              <select value={form.owner_number} onChange={(e) => setForm({ ...form, owner_number: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                <option value="1st">1st Owner</option>
                <option value="2nd">2nd Owner</option>
                <option value="3rd">3rd Owner</option>
                <option value="4th">4th+ Owner</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">KM Driven</label>
              <input type="number" value={form.km_driven} onChange={(e) => setForm({ ...form, km_driven: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Add to Stock</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
