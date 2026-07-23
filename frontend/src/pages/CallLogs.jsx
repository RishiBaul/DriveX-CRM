import { useCallback, useEffect, useState } from 'react'

export default function CallLogs() {
  const [calls, setCalls] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)

  const fetchCalls = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/calls/?skip=${(page - 1) * 20}&limit=20`)
      const data = await res.json()
      setCalls(data.items || [])
      setTotal(data.total || 0)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { fetchCalls() }, [fetchCalls])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Call Logs</h1>
        <span className="text-sm text-gray-400">{total} total calls</span>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><svg className="h-6 w-6 animate-spin text-indigo-600" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg></div>
      ) : calls.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-16 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
          <p className="mt-4 text-sm text-gray-500">No call logs yet. Calls will appear here automatically.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-100">
            <thead><tr className="bg-gray-50/50">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Customer</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Number</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Called By</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Direction</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Duration</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">When</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Recording</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {calls.map((call) => (
                <tr key={call.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{call.customer_name || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{call.receiver_number}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{call.user_name || '—'}</td>
                  <td className="px-4 py-3"><span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${call.direction === 'inbound' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>{call.direction}</span></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{Math.floor(call.duration / 60)}m {Math.round(call.duration % 60)}s</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(call.created_at).toLocaleString()}</td>
                  <td className="px-4 py-3">{call.recording_url ? <a href={call.recording_url} className="text-indigo-600 hover:text-indigo-500 text-sm">Listen</a> : <span className="text-sm text-gray-400">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {total > 20 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">Page {page}</p>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="rounded-lg border px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Previous</button>
            <button disabled={page * 20 >= total} onClick={() => setPage(p => p + 1)} className="rounded-lg border px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Next</button>
          </div>
        </div>
      )}
    </div>
  )
}
