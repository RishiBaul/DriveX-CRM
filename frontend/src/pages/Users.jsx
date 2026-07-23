import { useCallback, useEffect, useState } from 'react'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ username: '', email: '', role: 'sales_executive', phone: '' })

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/users/')
      setUsers(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.username || !form.email) return
    const res = await fetch('/api/users/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) {
      setShowForm(false)
      setForm({ username: '', email: '', role: 'sales_executive', phone: '' })
      fetchUsers()
    } else {
      const err = await res.json()
      alert(err.detail || 'Failed to create user')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return
    await fetch(`/api/users/${id}`, { method: 'DELETE' })
    fetchUsers()
  }

  const ROLE_COLORS = {
    sales_executive: 'bg-blue-50 text-blue-700',
    manager: 'bg-purple-50 text-purple-700',
    admin: 'bg-amber-50 text-amber-700',
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Sales People</h1>
        <button onClick={() => setShowForm(!showForm)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">{showForm ? 'Cancel' : 'Add User'}</button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl border bg-white p-5 space-y-3 shadow-sm">
          <div className="grid grid-cols-2 gap-3">
            <input type="text" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option value="sales_executive">Sales Executive</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
            <input type="text" placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Create User</button>
        </form>
      )}
      {loading ? (
        <div className="flex justify-center py-12"><svg className="h-6 w-6 animate-spin text-indigo-600" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg></div>
      ) : users.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-16 text-center"><p className="text-sm text-gray-500">No users yet.</p></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((u) => (
            <div key={u.id} className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-sm font-bold text-white shadow-sm">{u.username?.charAt(0).toUpperCase()}</div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{u.username}</p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(u.id)} className="text-[10px] text-red-500 hover:text-red-700">Delete</button>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${ROLE_COLORS[u.role] || 'bg-gray-50 text-gray-600'}`}>{u.role.replace('_', ' ')}</span>
                {u.phone && <span className="text-[10px] text-gray-400">{u.phone}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
