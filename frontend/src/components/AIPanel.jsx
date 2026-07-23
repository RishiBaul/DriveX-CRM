import { useState } from 'react'
import { aiApi } from '../api/client'

const AI_ACTIONS = [
  { key: 'followup', label: 'Follow-up Email', icon: '✉️' },
  { key: 'summarize', label: 'Summarize Notes', icon: '📋' },
  { key: 'nextAction', label: 'Next Best Action', icon: '🎯' },
]

export default function AIPanel({ customer, notes }) {
  const [expanded, setExpanded] = useState(false)
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [meetingNotes, setMeetingNotes] = useState('')

  const handleAction = async (action) => {
    setLoading(true)
    setResult('')
    setExpanded(true)
    try {
      let res
      switch (action) {
        case 'followup':
          res = await aiApi.followupEmail({
            customer_name: customer.name,
            customer_company: customer.company,
            context: notes[0]?.content || '',
          })
          setResult(`Subject: ${res.data.subject}\n\n${res.data.body}`)
          break
        case 'summarize':
          res = await aiApi.summarizeNotes({ notes: notes.map((n) => n.content) })
          setResult(res.data.summary)
          break
        case 'nextAction':
          res = await aiApi.nextBestAction({
            customer_name: customer.name,
            customer_status: customer.status,
            recent_notes: notes.slice(0, 5).map((n) => n.content),
          })
          setResult(res.data.action)
          break
      }
    } catch {
      setResult('AI service unavailable. Configure OPENAI_API_KEY or OLLAMA_BASE_URL.')
    } finally {
      setLoading(false)
    }
  }

  const handleMeetingSummary = async () => {
    if (!meetingNotes.trim()) return
    setLoading(true)
    setResult('')
    setExpanded(true)
    try {
      const res = await aiApi.meetingSummary({ meeting_notes: meetingNotes })
      setResult(res.data.summary)
    } catch {
      setResult('AI service unavailable.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between text-sm font-semibold text-gray-900"
      >
        <span className="flex items-center gap-2">
          <svg className="h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          AI Assistant
        </span>
        <svg
          className={`h-4 w-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {expanded && (
        <div className="mt-3 space-y-2">
          <div className="flex gap-1">
            {AI_ACTIONS.map((action) => (
              <button
                key={action.key}
                onClick={() => handleAction(action.key)}
                disabled={loading}
                className="flex-1 rounded-md border px-2 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                {action.icon} {action.label}
              </button>
            ))}
          </div>
          <textarea
            value={meetingNotes}
            onChange={(e) => setMeetingNotes(e.target.value)}
            placeholder="Paste meeting notes..."
            rows={2}
            className="block w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            onClick={handleMeetingSummary}
            disabled={loading || !meetingNotes.trim()}
            className="w-full rounded-md bg-indigo-600 px-2 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Meeting Summary'}
          </button>
          {result && (
            <div className="rounded-md border bg-gray-50 p-3">
              <pre className="whitespace-pre-wrap text-xs text-gray-900 font-sans">{result}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
