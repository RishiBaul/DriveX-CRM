import { useCallback, useEffect, useState } from 'react'

export default function Messages() {
  const [messages, setMessages] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetchMessages = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/messages/?limit=50')
      const data = await res.json()
      setMessages(data.items || [])
      setTotal(data.total || 0)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchMessages() }, [fetchMessages])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Messages</h1>
        <span className="text-sm text-gray-400">{total} total</span>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><svg className="h-6 w-6 animate-spin text-indigo-600" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg></div>
      ) : messages.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-16 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          <p className="mt-4 text-sm text-gray-500">No messages yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">{msg.customer_name || msg.to_number}</span>
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${msg.direction === 'inbound' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>{msg.direction}</span>
                    <span className="text-[10px] text-gray-400">{msg.provider}</span>
                  </div>
                  <p className="text-sm text-gray-600">{msg.content}</p>
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-gray-400">
                    <span>From: {msg.from_number}</span>
                    <span>To: {msg.to_number}</span>
                    <span>By: {msg.user_name || '—'}</span>
                    <span>{new Date(msg.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
