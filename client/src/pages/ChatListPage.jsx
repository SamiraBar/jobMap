// client/src/pages/ChatListPage.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import useAuthStore from '../store/authStore'

export default function ChatListPage() {
  const [threads, setThreads] = useState([])
  const [loading, setLoading] = useState(true)
  const user = useAuthStore(s => s.user)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/chats').then(r => setThreads(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-20 text-gray-400">Загрузка...</div>

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-4">💬 Чаты</h1>
      {threads.length === 0 ? (
        <div className="text-center text-gray-400 py-10">
          <p className="text-4xl mb-2">💬</p>
          <p>Чатов пока нет</p>
          {user?.role === 'candidate' && (
            <p className="text-sm mt-2">Откликнитесь на вакансию, чтобы начать общение</p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {threads.map(t => {
            const other = user.role === 'candidate' ? t.employer : t.candidate
            return (
              <div
                key={t._id}
                onClick={() => navigate(`/app/chat/${t._id}`)}
                className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 cursor-pointer hover:shadow-md transition-shadow card-hover"
              >
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-base shrink-0">
                  {other?.name?.[0] || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{other?.name}</p>
                  <p className="text-xs text-gray-500 truncate">{t.vacancy?.title} — {t.vacancy?.company}</p>
                </div>
                <span className="text-gray-400">›</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
