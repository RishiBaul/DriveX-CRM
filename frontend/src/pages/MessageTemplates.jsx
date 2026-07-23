import { useCallback, useEffect, useState } from 'react'

export default function MessageTemplates() {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', content: '', category: 'general' })

  const fetchTemplates = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/messages/templates')
      setTemplates(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTemplates() }, [fetchTemplates])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.name || !form.content) return
    const res = await fetch('/api/messages/templates', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      const t = await res.json()
      setTemplates((prev) => [t, ...prev])
      setShowForm(false)
      setForm({ name: '', content: '', category: 'general' })
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete template?')) return
    await fetch(`/api/messages/templates/${id}`, { method: 'DELETE' })
    setTemplates((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Message Templates</h1>
        <button onClick={() => setShowForm(!showForm)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">{showForm ? 'Cancel' : 'Add Template'}</button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl border bg-white p-5 space-y-3 shadow-sm">
          <div className="grid grid-cols-2 gap-3">
            <input type="text" placeholder="Template name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option value="general">General</option>
              <option value="followup">Follow-up</option>
              <option value="reminder">Reminder</option>
              <option value="offer">Offer</option>
            </select>
          </div>
          <textarea placeholder="Message content" rows={3} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Save Template</button>
        </form>
      )}
      {loading ? (
        <div className="flex justify-center py-12"><svg className="h-6 w-6 animate-spin text-indigo-600" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg></div>
      ) : templates.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-16 text-center">
          <p className="text-sm text-gray-500">No templates yet. Create one to get started.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <div key={t.id} className="rounded-xl border bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                  <span className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">{t.category}</span>
                </div>
                <button onClick={() => handleDelete(t.id)} className="text-[10px] text-red-500 hover:text-red-700">Delete</button>
              </div>
              <p className="text-xs text-gray-600 line-clamp-3">{t.content}</p>
              <p className="mt-2 text-[10px] text-gray-400">{new Date(t.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
