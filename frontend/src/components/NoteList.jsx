import { useState } from 'react'
import { notesApi } from '../api/client'

const TYPE_STYLES = {
  general: 'bg-gray-100 text-gray-700',
  meeting: 'bg-blue-100 text-blue-700',
  call: 'bg-green-100 text-green-700',
  email: 'bg-yellow-100 text-yellow-700',
}

export default function NoteList({ customerId, notes, onUpdate }) {
  const [content, setContent] = useState('')
  const [type, setType] = useState('general')
  const [adding, setAdding] = useState(false)

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setAdding(true)
    try {
      await notesApi.create(customerId, { content, type })
      setContent('')
      setType('general')
      onUpdate()
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this note?')) return
    await notesApi.delete(id)
    onUpdate()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Notes</h3>
        <span className="text-xs text-gray-400">{notes.length}</span>
      </div>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text" value={content} onChange={(e) => setContent(e.target.value)}
          placeholder="Add a note..."
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-lg border border-gray-300 px-2 py-2 text-sm">
          <option value="general">Gen</option>
          <option value="meeting">Meet</option>
          <option value="call">Call</option>
          <option value="email">Email</option>
        </select>
        <button type="submit" disabled={adding || !content.trim()} className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
          Add
        </button>
      </form>
      {notes.length === 0 ? (
        <p className="text-sm text-gray-400">No notes yet.</p>
      ) : (
        <div className="space-y-2">
          {notes.map((note) => (
            <div key={note.id} className="rounded-lg border bg-gray-50/50 p-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{note.content}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-gray-400">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${TYPE_STYLES[note.type] || TYPE_STYLES.general}`}>
                      {note.type}
                    </span>
                    <span>by {note.user_name || 'Unknown'}</span>
                    <span>·</span>
                    <span>{new Date(note.created_at).toLocaleString()}</span>
                  </div>
                </div>
                <button onClick={() => handleDelete(note.id)} className="ml-2 text-[10px] text-red-500 hover:text-red-700 flex-shrink-0">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
