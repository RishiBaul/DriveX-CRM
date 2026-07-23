export default function Timeline({ timeline }) {
  if (!timeline) return null

  const events = (timeline.events || []).map((e) => ({
    ...e,
    icon: e.action === 'customer_created' ? (
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      </svg>
    ) : e.action === 'customer_updated' ? (
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ) : (
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    color: e.action === 'customer_created' ? 'bg-green-500' : e.action === 'customer_updated' ? 'bg-blue-500' : 'bg-indigo-500',
  })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Timeline</h3>
      {events.length === 0 ? (
        <p className="text-xs text-gray-400">No activity recorded yet.</p>
      ) : (
        <div className="space-y-0">
          {events.slice(0, 10).map((event, idx) => (
            <div key={idx} className="relative flex gap-2.5 pb-4 last:pb-0">
              {idx < events.length - 1 && idx < 9 && (
                <div className="absolute left-[13px] top-4 h-full w-px bg-gray-200" />
              )}
              <div className={`relative z-10 flex h-3.5 w-3.5 min-w-[14px] items-center justify-center rounded-full ${event.color} text-white mt-0.5`}>
                {event.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-900 leading-tight">{event.description}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {new Date(event.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
          {events.length > 10 && (
            <p className="text-[10px] text-gray-400 mt-1">+{events.length - 10} more events</p>
          )}
        </div>
      )}
    </div>
  )
}
