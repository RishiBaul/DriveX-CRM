import { useCallback, useEffect, useState } from 'react'
import { tasksApi } from '../api/client'

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', priority: 'medium', due_date: '' })

  const fetchTasks = useCallback(async () => {
    try {
      const res = await tasksApi.list()
      setTasks(res.data || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    try {
      const res = await tasksApi.create({ title: form.title, priority: form.priority, due_date: form.due_date || null })
      setTasks((prev) => [res.data, ...prev])
      setShowForm(false)
      setForm({ title: '', priority: 'medium', due_date: '' })
    } catch {}
  }

  const updateStatus = async (id, status) => {
    await tasksApi.update(id, { status })
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)))
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return
    await tasksApi.delete(id)
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const PRIORITY_COLORS = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-amber-100 text-amber-700',
    high: 'bg-red-100 text-red-700',
  }

  const STATUS_COLORS = {
    pending: 'bg-yellow-100 text-yellow-700',
    in_progress: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
  }

  if (loading) return <p className="p-6 text-sm text-gray-500">Loading tasks...</p>

  const pending = tasks.filter((t) => t.status !== 'completed')
  const completed = tasks.filter((t) => t.status === 'completed')

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        <button onClick={() => setShowForm(!showForm)} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          {showForm ? 'Cancel' : 'Add Task'}
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="rounded-lg border bg-white p-4 flex gap-3">
          <input type="text" placeholder="Task title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm" required />
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2 text-sm">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Create</button>
        </form>
      )}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Pending ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-gray-400">No pending tasks.</p>
        ) : (
          <div className="space-y-2">
            {pending.map((task) => (
              <div key={task.id} className="rounded-lg border bg-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <input type="checkbox" onChange={() => updateStatus(task.id, 'completed')} className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{task.title}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span>
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[task.status]}`}>{task.status.replace('_', ' ')}</span>
                      {task.due_date && <span className={`text-xs ${new Date(task.due_date) < new Date() ? 'text-red-500' : 'text-gray-400'}`}>Due {new Date(task.due_date).toLocaleDateString()}</span>}
                      {task.customer_name && <span className="text-xs text-gray-400">{task.customer_name}</span>}
                    </div>
                  </div>
                </div>
                <button onClick={() => handleDelete(task.id)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
              </div>
            ))}
          </div>
        )}
      </div>
      {completed.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Completed ({completed.length})</h2>
          <div className="space-y-2 opacity-60">
            {completed.map((task) => (
              <div key={task.id} className="rounded-lg border bg-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <input type="checkbox" checked onChange={() => updateStatus(task.id, 'pending')} className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
                  <p className="text-sm text-gray-500 line-through">{task.title}</p>
                </div>
                <button onClick={() => handleDelete(task.id)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
