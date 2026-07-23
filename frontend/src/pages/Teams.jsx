import { useCallback, useEffect, useState } from 'react'

export default function Teams() {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [expanded, setExpanded] = useState(null)
  const [members, setMembers] = useState([])
  const [users, setUsers] = useState([])
  const [showAddMember, setShowAddMember] = useState(null)

  const fetchTeams = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/teams/')
      setTeams(await res.json())
      const uRes = await fetch('/api/users/')
      setUsers(await uRes.json())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTeams() }, [fetchTeams])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.name) return
    const res = await fetch('/api/teams/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) {
      setShowForm(false)
      setForm({ name: '', description: '' })
      fetchTeams()
    }
  }

  const toggleExpand = async (teamId) => {
    if (expanded === teamId) { setExpanded(null); return }
    setExpanded(teamId)
    const res = await fetch(`/api/teams/${teamId}/members`)
    setMembers(await res.json())
  }

  const handleAddMember = async (teamId, userId) => {
    await fetch(`/api/teams/${teamId}/members`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: userId }) })
    const res = await fetch(`/api/teams/${teamId}/members`)
    setMembers(await res.json())
    setShowAddMember(null)
  }

  const handleRemoveMember = async (teamId, memberId) => {
    if (!confirm('Remove member from team?')) return
    await fetch(`/api/teams/${teamId}/members/${memberId}`, { method: 'DELETE' })
    const res = await fetch(`/api/teams/${teamId}/members`)
    setMembers(await res.json())
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this team?')) return
    await fetch(`/api/teams/${id}`, { method: 'DELETE' })
    fetchTeams()
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Teams</h1>
        <button onClick={() => setShowForm(!showForm)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">{showForm ? 'Cancel' : 'Create Team'}</button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl border bg-white p-5 space-y-3 shadow-sm">
          <input type="text" placeholder="Team name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <input type="text" placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Create</button>
        </form>
      )}
      {loading ? (
        <div className="flex justify-center py-12"><svg className="h-6 w-6 animate-spin text-indigo-600" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg></div>
      ) : teams.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-16 text-center"><p className="text-sm text-gray-500">No teams yet.</p></div>
      ) : (
        <div className="space-y-4">
          {teams.map((team) => (
            <div key={team.id} className="rounded-xl border bg-white shadow-sm">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 text-sm font-bold text-white">{team.name.charAt(0)}</div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{team.name}</p>
                      <p className="text-xs text-gray-500">{team.member_count} members {team.description ? `· ${team.description}` : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleExpand(team.id)} className="text-xs text-indigo-600 hover:text-indigo-500">{expanded === team.id ? 'Hide' : 'Members'}</button>
                    <button onClick={() => handleDelete(team.id)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
                  </div>
                </div>
              </div>
              {expanded === team.id && (
                <div className="border-t px-5 py-4 space-y-3 bg-gray-50/50">
                  {members.map((m) => (
                    <div key={m.id} className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-[10px] font-bold text-gray-600">{m.username?.charAt(0) || '?'}</div>
                        <span className="text-sm text-gray-700">{m.username || m.user_id}</span>
                        <span className="text-[10px] text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">{m.role}</span>
                      </div>
                      <button onClick={() => handleRemoveMember(team.id, m.id)} className="text-[10px] text-red-500 hover:text-red-700">Remove</button>
                    </div>
                  ))}
                  {showAddMember === team.id ? (
                    <div className="flex gap-2">
                      <select onChange={(e) => { if (e.target.value) handleAddMember(team.id, e.target.value) }} className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm">
                        <option value="">Select user...</option>
                        {users.filter(u => !members.find(m => m.user_id === u.id)).map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
                      </select>
                      <button onClick={() => setShowAddMember(null)} className="text-xs text-gray-500">Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => setShowAddMember(team.id)} className="text-xs font-medium text-indigo-600 hover:text-indigo-500">+ Add Member</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
